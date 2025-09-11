import { readFileSync } from 'fs';
import { join } from 'path';
import { NanoGPTClient } from '../utils/nanogpt-client';
import { TravelInfoExtractor } from './travel-info-extractor';
import { TravelContextBuilder } from './travel-context-builder';

export class TravelAgentApp {
  private nanoGPTClient: NanoGPTClient;
  private infoExtractor: TravelInfoExtractor;
  private contextBuilder: TravelContextBuilder;
  private agentBehavior: string;

  constructor(apiKey: string, baseUrl: string) {
    this.nanoGPTClient = new NanoGPTClient(apiKey, baseUrl);
    this.infoExtractor = new TravelInfoExtractor();
    this.contextBuilder = new TravelContextBuilder();
    
    try {
      const behaviorPath = join(process.cwd(), 'config', 'agent-behavior.txt');
      this.agentBehavior = readFileSync(behaviorPath, 'utf-8');
    } catch (error) {
      console.error('Could not load agent behavior config:', error);
      this.agentBehavior = this.getDefaultBehavior();
    }
  }

  async processMessage(
    message: string,
    userId: string | undefined,
    sessionId?: string,
    conversationHistory: any[] = []
  ): Promise<any> {
    try {
      const extractedInfo = this.infoExtractor.extractTravelInfo(message);
      const intent = this.infoExtractor.determineIntent(message);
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
        conversationHistory.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        {
          maxTokens: 1000,
          temperature: 0.7,
          maxHistoryLength: 10
        }
      );
      
      const { cleanReply, itinerary } = this.parseResponse(aiResponse);
      
      if (userId && Object.keys(extractedInfo).length > 0) {
        await this.contextBuilder.updateUserPreferencesFromExtraction(userId, extractedInfo);
      }
      
      const sessionMessage: any = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        role: 'user',
        content: message,
        timestamp: new Date(),
        extractedData: extractedInfo ?? null,
        intent,
        confidence: this.calculateConfidence(extractedInfo, intent)
      };
      
      const responseMessage: any = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        role: 'assistant',
        content: cleanReply,
        timestamp: new Date(),
        extractedData: null
      };
      
      const session: any = {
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
          messageCount: conversationHistory.length + 1
        },
        messages: [...conversationHistory, sessionMessage, responseMessage],
        currentItinerary: itinerary,
        status: 'active'
      };
      
      await this.contextBuilder.saveSession(session);
      
      return {
        reply: cleanReply,
        itinerary,
        extractedInfo,
        intent,
        confidence: this.calculateConfidence(extractedInfo, intent),
        suggestedActions: this.generateSuggestedActions(conversationPhase, extractedInfo),
        conversationPhase
      };
      
    } catch (error) {
      console.error('Error processing message:', error);
      return {
        reply: "I'm sorry, I'm having trouble processing your request right now. Could you please try again?",
        intent: 'error',
        confidence: 0,
        suggestedActions: ['Try rephrasing your message', 'Check your connection'],
        conversationPhase: 'gathering'
      };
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
        systemPrompt += `- Provide a warm welcome
- Ask about their travel dreams
- Show genuine interest in their story
- Keep it conversational and friendly`;
        break;
      case 'gathering':
        systemPrompt += `- Ask specific questions to gather missing information
- Focus on the most important details first (destination, dates, travelers)
- Be patient and encouraging
- Reference any information already provided`;
        break;
      case 'planning':
        systemPrompt += `- Start creating preliminary itinerary suggestions
- Ask for preferences on specific activities or accommodations
- Provide options and alternatives
- Begin structuring the trip outline`;
        break;
      case 'refining':
        systemPrompt += `- Present detailed itinerary with day-by-day breakdown
- Ask for feedback and adjustments
- Provide cost estimates when possible
- Prepare for booking phase`;
        break;
      case 'booking':
        systemPrompt += `- Guide through booking process
- Provide final confirmations
- Offer additional services
- Ensure all details are correct`;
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

  private parseResponse(response: string): { cleanReply: string; itinerary: any } {
    let cleanReply = response;
    let itinerary: any = null;
    
    try {
      const jsonBlockMatch = response.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonBlockMatch) {
        const jsonStr = jsonBlockMatch[1].trim();
        const parsedJson = JSON.parse(jsonStr);
        if (parsedJson.itinerary) {
          itinerary = {
            id: `itinerary_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            ...parsedJson.itinerary,
            createdAt: new Date(),
            userId: '',
            status: 'draft',
            currency: 'USD'
          };
          cleanReply = response.replace(jsonBlockMatch[0], '').trim();
        }
      }
    } catch (e) {
      console.log('No valid itinerary JSON found in response:', e);
    }
    
    return { cleanReply, itinerary };
  }

  private calculateConfidence(extractedInfo: any, intent: string): number {
    let confidence = 0.5;
    
    if (extractedInfo.destinations?.length) confidence += 0.2;
    if (extractedInfo.dates?.preferredMonths?.length) confidence += 0.1;
    if (extractedInfo.travelers?.adults) confidence += 0.1;
    if (extractedInfo.budget?.amount) confidence += 0.1;
    
    const highConfidenceIntents = ['trip_planning', 'booking', 'budget_inquiry'];
    if (highConfidenceIntents.includes(intent)) confidence += 0.1;
    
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
        if (!extractedInfo.destinations?.length) actions.push('Specify your destination');
        if (!extractedInfo.dates?.preferredMonths?.length) actions.push('Share your travel dates');
        if (!extractedInfo.travelers?.adults) actions.push('Tell me who\'s traveling');
        if (!extractedInfo.budget?.amount) actions.push('Share your budget range');
        break;
      case 'planning':
        actions.push('Review the suggested itinerary');
        actions.push('Request modifications');
        break;
      case 'refining':
        actions.push('Finalize the itinerary');
        actions.push('Get cost estimates');
        break;
    }
    
    return actions;
  }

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