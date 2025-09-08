import { NextApiRequest, NextApiResponse } from 'next';
import { TravelAgentApp } from '../../../services/travel-agent';
import { SessionMessage } from '../../../types/travel-agent';

const NANOGPT_API_KEY = process.env.NANOGPT_API_KEY;
const NANOGPT_BASE_URL = process.env.NANOGPT_BASE_URL;

let travelAgent: TravelAgentApp | null = null;

// Initialize travel agent singleton
function getTravelAgent(): TravelAgentApp {
  if (!travelAgent && NANOGPT_API_KEY && NANOGPT_BASE_URL) {
    travelAgent = new TravelAgentApp(NANOGPT_API_KEY, NANOGPT_BASE_URL);
  }
  return travelAgent!;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, userId, sessionId, conversationHistory = [] } = req.body;

  if (!message || message.trim() === '') {
    return res.status(400).json({ error: 'Message is required' });
  }

  if (!NANOGPT_API_KEY || !NANOGPT_BASE_URL) {
    console.error('Missing API configuration:', { 
      hasKey: !!NANOGPT_API_KEY, 
      hasUrl: !!NANOGPT_BASE_URL 
    });
    return res.status(500).json({ error: 'API configuration missing' });
  }

  try {
    // Generate userId if not provided (for guest users)
    const currentUserId = userId || `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Convert conversation history to SessionMessage format
    const sessionMessages: SessionMessage[] = conversationHistory.map((msg: any, index: number) => ({
      id: msg.id || `msg_${index}_${Date.now()}`,
      role: msg.role,
      content: msg.content,
      timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
      extractedData: msg.extractedData,
      intent: msg.intent,
      confidence: msg.confidence
    }));

    console.log('Processing smart message:', {
      userId: currentUserId,
      sessionId,
      messageLength: message.length,
      historyLength: sessionMessages.length
    });

    // Process message with travel agent
    const agent = getTravelAgent();
    const response = await agent.processMessage(
      message.trim(),
      currentUserId,
      sessionId,
      sessionMessages
    );

    console.log('Smart agent response:', {
      hasReply: !!response.reply,
      hasItinerary: !!response.itinerary,
      intent: response.intent,
      confidence: response.confidence,
      phase: response.conversationPhase
    });

    // Format response for client
    const responseData = {
      reply: response.reply,
      itinerary: response.itinerary,
      extractedInfo: response.extractedInfo,
      intent: response.intent,
      confidence: response.confidence,
      suggestedActions: response.suggestedActions,
      conversationPhase: response.conversationPhase,
      userId: currentUserId,
      conversationHistory: [
        ...sessionMessages,
        {
          id: `msg_user_${Date.now()}`,
          role: 'user',
          content: message.trim(),
          timestamp: new Date(),
          extractedData: response.extractedInfo,
          intent: response.intent,
          confidence: response.confidence
        },
        {
          id: `msg_assistant_${Date.now()}`,
          role: 'assistant',
          content: response.reply,
          timestamp: new Date()
        }
      ]
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error('Smart chat API error:', error);
    res.status(500).json({ 
      error: 'Failed to process your message. Please try again.',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}