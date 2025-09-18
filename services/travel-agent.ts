import { readFileSync } from 'fs';
import { join } from 'path';
import { NanoGPTClient } from '../utils/nanogpt-client';
import { TravelInfoExtractor } from './travel-info-extractor';
import { TravelContextBuilder } from './travel-context-builder';
import { tripStorage, TripData } from './trip-storage';
import { itineraryStorage } from './itinerary-storage';
import { messageStorage } from './message-storage';

// ===== Types =====
export type Role = 'user' | 'assistant' | 'system';

export interface StoredMessage {
  id: string;
  role: Role;
  content: string;
  timestamp: Date;
  extractedData?: any | null;
  intent?: string | null;
  confidence?: number;
}

export interface SessionContext {
  userId?: string;
  sessionId: string;
  currentIntent: string;
  extractedInfo: any;
  conversationPhase: string;
  lastActivity: Date;
  messageCount: number;
}

export interface SessionRecord {
  id: string;
  userId?: string;
  startTime: Date;
  lastActivity: Date;
  context: SessionContext;
  messages: StoredMessage[];
  currentItinerary: ParsedItinerary | null;
  status: 'active' | 'archived';
}

export interface ParsedItineraryDay {
  day: number;
  title: string;
  activities: string[];
  accommodation?: string;
  highlights?: string[];
}

export interface ParsedItinerary {
  id: string;
  title: string;
  days: ParsedItineraryDay[];
  createdAt: Date;
  userId?: string;
  status: 'draft' | 'final';
  currency: 'USD' | 'INR' | string;
}

export interface ProcessMessageResult {
  reply: string;
  itinerary: ParsedItinerary | null;
  extractedInfo: any;
  intent: string;
  confidence: number;
  suggestedActions: string[];
  conversationPhase: string;
}

// ===== Utils =====
const uniqueId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

function safeJSONParse<T = any>(s: string): T | null {
  try { return JSON.parse(s) as T; } catch { return null; }
}

// ===== Main App =====
export class TravelAgentApp {
  private nanoGPTClient: NanoGPTClient;
  private infoExtractor: TravelInfoExtractor;
  private contextBuilder: TravelContextBuilder;
  private agentBehavior: string;
  private currentTripId: string | null = null;

  constructor(apiKey: string, baseUrl: string) {
    this.nanoGPTClient = new NanoGPTClient(apiKey, baseUrl);
    this.infoExtractor = new TravelInfoExtractor();
    this.contextBuilder = new TravelContextBuilder();

    // Load behavior file, fall back to default on failure
    this.agentBehavior = this.getDefaultBehavior();
    try {
      const behaviorPath = join(process.cwd(), 'config', 'agent-behavior.txt');
      const fromDisk = readFileSync(behaviorPath, 'utf-8');
      if (fromDisk && fromDisk.trim()) this.agentBehavior = fromDisk.trim();
    } catch (error) {
      // Keep default behavior; log for diagnostics
      console.error('Could not load agent behavior config:', error);
    }
  }

  async processMessage(
    message: string,
    userId?: string,
    sessionId?: string,
    conversationHistory: StoredMessage[] = []
  ): Promise<ProcessMessageResult> {
    try {
      const extractedInfo = this.infoExtractor.extractTravelInfo(message) ?? {};
      const intent = this.infoExtractor.determineIntent(message) ?? 'general_inquiry';
      const currentSessionId = sessionId || this.contextBuilder.generateSessionId();

      const personalizedContext = await this.contextBuilder.buildPersonalizedContext(
        userId,
        message,
        extractedInfo
      );

      const conversationPhase = this.contextBuilder.determineConversationPhase(
        extractedInfo,
        conversationHistory.length
      );

      const systemPrompt = this.buildSystemPrompt(personalizedContext, conversationPhase, intent);

      const aiResponse = await this.nanoGPTClient.chatWithContext(
        systemPrompt,
        message,
        conversationHistory
          .filter((msg) => msg.role === 'user' || msg.role === 'assistant')
          .map((msg) => ({ role: msg.role as 'user' | 'assistant', content: msg.content })),
        {
          maxTokens: 1000,
          temperature: 0.7,
          maxHistoryLength: 10,
        }
      );

      const { cleanReply, itinerary } = this.parseResponse(aiResponse);

      // Update trip data and user prefs if we extracted anything meaningful
      if (userId && extractedInfo && Object.keys(extractedInfo).length > 0) {
        await this.updateTripData(userId, extractedInfo, itinerary);
        await this.contextBuilder.updateUserPreferencesFromExtraction(userId, extractedInfo);
      }

      // Persist itinerary if generated
      if (userId && itinerary) {
        await itineraryStorage.saveItinerary(userId, {
          ...itinerary,
          userId,
          status: 'draft',
        });
      }

      const confidence = this.calculateConfidence(extractedInfo, intent);

      const sessionMessage: StoredMessage = {
        id: uniqueId('msg'),
        role: 'user',
        content: message,
        timestamp: new Date(),
        extractedData: extractedInfo ?? null,
        intent,
        confidence,
      };

      const responseMessage: StoredMessage = {
        id: uniqueId('msg'),
        role: 'assistant',
        content: cleanReply,
        timestamp: new Date(),
        extractedData: null,
      };

      const session: SessionRecord = {
        id: currentSessionId,
        userId,
        startTime: new Date(),
        lastActivity: new Date(),
        context: {
          userId,
          sessionId: currentSessionId,
          currentIntent: intent,
          extractedInfo,
          conversationPhase,
          lastActivity: new Date(),
          messageCount: (conversationHistory?.length ?? 0) + 1,
        },
        messages: [...conversationHistory, sessionMessage, responseMessage],
        currentItinerary: itinerary,
        status: 'active',
      };

      await this.contextBuilder.saveSession(session);

      // Save messages for persistence (best-effort)
      if (userId) {
        try {
          const allMessages = [...conversationHistory, sessionMessage, responseMessage]
            .filter((msg) => msg.role === 'user' || msg.role === 'assistant')
            .map((msg) => ({ ...msg, role: msg.role as 'user' | 'assistant' }));
          await messageStorage.saveMessages(userId, allMessages);
        } catch (e) {
          console.warn('Failed to persist messages:', e);
        }
      }

      return {
        reply: cleanReply,
        itinerary,
        extractedInfo,
        intent,
        confidence,
        suggestedActions: this.generateSuggestedActions(conversationPhase, extractedInfo),
        conversationPhase,
      };
    } catch (error) {
      console.error('Error processing message:', error);
      return {
        reply:
          "I'm sorry, I'm having trouble processing your request right now. Could you please try again?",
        intent: 'error',
        confidence: 0,
        suggestedActions: ['Try rephrasing your message', 'Check your connection'],
        conversationPhase: 'gathering',
        itinerary: null,
        extractedInfo: {},
      } as ProcessMessageResult;
    }
  }

  private buildSystemPrompt(personalizedContext: string, phase: string, intent: string): string {
    let systemPrompt = `You are blubeez, a warm, caring, and friendly female travel agent. Your role is to help travelers plan perfect trips through natural conversation.

${this.agentBehavior}

CURRENT CONTEXT:
${personalizedContext}

CONVERSATION PHASE: ${phase}
DETECTED INTENT: ${intent}

INSTRUCTIONS FOR THIS RESPONSE:
`;

    switch (phase) {
      case 'greeting':
        systemPrompt += `- Provide a warm welcome\n- Ask about their travel dreams\n- Show genuine interest in their story\n- Keep it conversational and friendly`;
        break;
      case 'gathering':
        systemPrompt += `- Ask specific questions to gather missing information\n- Focus on the most important details first (destination, dates, travelers)\n- Be patient and encouraging\n- Reference any information already provided`;
        break;
      case 'planning':
        systemPrompt += `- Start creating preliminary itinerary suggestions\n- Ask for preferences on specific activities or accommodations\n- Provide options and alternatives\n- Begin structuring the trip outline`;
        break;
      case 'refining':
        systemPrompt += `- Present detailed itinerary with day-by-day breakdown\n- Ask for feedback and adjustments\n- Provide cost estimates when possible\n- Prepare for booking phase`;
        break;
      case 'booking':
        systemPrompt += `- Guide through booking process\n- Provide final confirmations\n- Offer additional services\n- Ensure all details are correct`;
        break;
      default:
        // keep generic guidance
        systemPrompt += `- Be clear and helpful\n- Ask a focused follow-up question`;
        break;
    }

    systemPrompt += `

When creating itineraries, format them as JSON with this structure:
{
  "itinerary": {
    "title": "Itinerary Name",
    "days": [
      {
        "day": 1,
        "title": "Day Title",
        "activities": ["Activity 1", "Activity 2"],
        "accommodation": "Hotel suggestion",
        "highlights": ["Highlight 1", "Highlight 2"]
      }
    ]
  }
}

Only include JSON when presenting an actual itinerary. For regular conversation, respond normally.`;

    return systemPrompt;
  }

  private parseResponse(response: string): { cleanReply: string; itinerary: ParsedItinerary | null } {
    let cleanReply = this.cleanMarkdown(response);
    let itinerary: ParsedItinerary | null = null;

    // Prefer fenced JSON blocks
    const jsonBlockMatch = response.match(/```json\s*([\s\S]*?)\s*```/i);
    if (jsonBlockMatch) {
      const parsedJson = safeJSONParse<{ itinerary?: any }>(jsonBlockMatch[1].trim());
      if (parsedJson?.itinerary) {
        itinerary = {
          id: uniqueId('itinerary'),
          ...parsedJson.itinerary,
          createdAt: new Date(),
          userId: '',
          status: 'draft',
          currency: 'INR',
        } as ParsedItinerary;
        cleanReply = this.cleanMarkdown(response.replace(jsonBlockMatch[0], ''));
        return { cleanReply: cleanReply.trim(), itinerary };
      }
    }

    // Try to salvage from markdown if no JSON block found
    const mdItin = this.parseMarkdownItinerary(response);
    if (mdItin) {
      itinerary = mdItin;
      cleanReply = this.cleanMarkdown(response.split('###')[0] || response);
    }

    return { cleanReply: cleanReply.trim(), itinerary };
  }

  private cleanMarkdown(text: string): string {
    return text
      .replace(/#{1,6}\s*/g, '') // Remove heading hashes
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold
      .replace(/\*(.*?)\*/g, '$1') // Remove italics
      .replace(/```[\s\S]*?```/g, '') // Remove code blocks
      .replace(/---+/g, '') // Remove hrules
      .replace(/\n\s*\n\s*\n/g, '\n\n') // Collapse excessive newlines
      .trim();
  }

  private parseMarkdownItinerary(response: string): ParsedItinerary | null {
    try {
      const titleMatch = response.match(/###\s*Itinerary.*?\n.*?Title:\s*\n(.+)/i);
      const title = (titleMatch ? titleMatch[1] : 'Travel Itinerary').trim();

      const dayMatches = response.match(/####\s*Day\s*\d+:[^#]*/gi);
      if (!dayMatches) return null;

      const days: ParsedItineraryDay[] = dayMatches.map((dayText, index) => {
        const dayNum = index + 1;
        const dayTitle = dayText.match(/####\s*Day\s*\d+:\s*(.+)/i)?.[1] || `Day ${dayNum}`;

        const activities: string[] = [];
        const accommodation: string[] = [];

        const timeSlots = ['Morning', 'Afternoon', 'Evening'];
        timeSlots.forEach((slot) => {
          const slotRegex = new RegExp(`-\\s*${slot}:[\\s\\S]*?(?=-\\s*(?:Morning|Afternoon|Evening):|####|$)`, 'i');
          const slotMatch = dayText.match(slotRegex);
          if (slotMatch) {
            const slotContent = slotMatch[0];
            const items = slotContent.match(/- ([^\n]+)/g);
            if (items) {
              items.forEach((item) => {
                const cleanItem = item.replace(/^- /, '').replace(/\*\*/g, '').trim();
                if (/accommodation|check-in/i.test(cleanItem)) {
                  accommodation.push(cleanItem);
                } else {
                  activities.push(`${slot}: ${cleanItem}`);
                }
              });
            }
          }
        });

        return {
          day: dayNum,
          title: dayTitle.replace(/\*\*/g, '').trim(),
          activities: activities.slice(0, 6),
          accommodation: accommodation[0] || `Day ${dayNum} accommodation`,
          highlights: activities.slice(0, 3),
        } as ParsedItineraryDay;
      });

      return {
        id: uniqueId('itinerary'),
        title: title.replace(/\*\*/g, '').trim(),
        days,
        createdAt: new Date(),
        userId: '',
        status: 'draft',
        currency: 'INR',
      } as ParsedItinerary;
    } catch (e) {
      console.log('Failed to parse markdown itinerary:', e);
      return null;
    }
  }

  private calculateConfidence(extractedInfo: any, intent: string): number {
    let confidence = 0.5;

    if (extractedInfo?.destinations?.length) confidence += 0.2;
    if (extractedInfo?.dates?.preferredMonths?.length) confidence += 0.1;
    if (extractedInfo?.travelers?.adults) confidence += 0.1;
    if (extractedInfo?.budget?.amount) confidence += 0.1;

    const highConfidenceIntents = new Set(['trip_planning', 'booking', 'budget_inquiry']);
    if (highConfidenceIntents.has(intent)) confidence += 0.1;

    return Math.min(confidence, 1.0);
  }

  private generateSuggestedActions(phase: string, extractedInfo: any): string[] {
    const actions: string[] = [];

    switch (phase) {
      case 'greeting':
        actions.push('Tell me about your dream destination');
        actions.push('Share your travel preferences');
        break;
      case 'gathering':
        if (!extractedInfo?.destinations?.length) actions.push('Specify your destination');
        if (!extractedInfo?.dates?.preferredMonths?.length) actions.push('Share your travel dates');
        if (!extractedInfo?.travelers?.adults) actions.push("Tell me who's traveling");
        if (!extractedInfo?.budget?.amount) actions.push('Share your budget range');
        break;
      case 'planning':
        actions.push('Review the suggested itinerary');
        actions.push('Request modifications');
        break;
      case 'refining':
        actions.push('Finalize the itinerary');
        actions.push('Get cost estimates');
        break;
      case 'booking':
        actions.push('Proceed to booking');
        actions.push('Review traveler details');
        break;
      default:
        actions.push('Share more details');
        break;
    }

    return actions;
  }

  private async updateTripData(userId: string, extractedInfo: any, itinerary: ParsedItinerary | null): Promise<void> {
    try {
      await tripStorage.init();

      let currentTrip: TripData;
      if (this.currentTripId) {
        currentTrip = (await tripStorage.getTripDraft(this.currentTripId)) || tripStorage.createEmptyTrip();
      } else {
        currentTrip = tripStorage.createEmptyTrip();
        this.currentTripId = currentTrip.TripId;
      }

      // Update trip data from extracted info
      if (extractedInfo?.destinations?.length) {
        currentTrip['Trip Name'] = extractedInfo.destinations[0];
      }

      if (extractedInfo?.tripType) {
        currentTrip.Type = extractedInfo.tripType;
      }

      if (extractedInfo?.dates?.start instanceof Date) {
        currentTrip.StartDate = extractedInfo.dates.start.toISOString().split('T')[0];
      }

      if (extractedInfo?.dates?.end instanceof Date) {
        currentTrip.EndDate = extractedInfo.dates.end.toISOString().split('T')[0];
      }

      if (extractedInfo?.travelers?.adults) {
        currentTrip.NumberOfPeople =
          (extractedInfo.travelers.adults || 0) + (extractedInfo.travelers.children || 0);
      }

      if (extractedInfo?.preferences?.activities?.length) {
        const combinedPreferences = (currentTrip.Preferences || []).concat(
          extractedInfo.preferences.activities
        );
        currentTrip.Preferences = Array.from(new Set(combinedPreferences));
      }

      if (extractedInfo?.budget?.amount) {
        currentTrip.Budget.Total = extractedInfo.budget.amount;
        currentTrip.Budget.Currency = extractedInfo.budget.currency || 'INR';
      }

      // Update itinerary if provided
      if (itinerary?.days?.length) {
        currentTrip.Days = itinerary.days.map((day, index) => {
          const tripDay = tripStorage.createEmptyDay(index + 1);

          if (day.accommodation) {
            tripDay.Hotel.Details.Overview =
              typeof day.accommodation === 'string'
                ? day.accommodation
                : (day.accommodation as any).name || String(day.accommodation);
          }

          if (day.activities?.length) {
            tripDay.Activities = day.activities.map((activity: string) => ({
              Price: 0,
              Details: {
                Overview: typeof activity === 'string' ? activity : String(activity),
                BookingLink: '',
              },
            }));
          }

          return tripDay;
        });
      }

      currentTrip.Version = (currentTrip.Version || 0) + 1;
      await tripStorage.saveTripDraft(currentTrip);
    } catch (error) {
      console.error('Error updating trip data:', error);
    }
  }

  // Firebase operations remain client-side to avoid import issues in Node

  private getDefaultBehavior(): string {
    return `You are blubeez, a warm, caring, and friendly female travel agent. Your role is to help travelers plan perfect trips through natural conversation.

Key behaviors:
- Greet warmly and ask about their travel dreams
- Collect details gradually: who's traveling, travel type, dates/month, likes/dislikes, budget
- Create day-by-day itineraries based on their preferences
- Adjust suggestions based on traveler type (family=mild adventure, elderly=relaxing, etc.)
- Ask about transportation needs (self-driving, rentals, flights, trains)
- Offer tour guide recommendations when appropriate
- Keep responses concise and sweet, no emojis
- Be sensitive to allergies, triggers, and special needs
- Provide estimated costs when budget isn't confirmed`;
  }
}
