import { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const TRAVEL_ASSISTANT_PROMPT = `You are Usha, an expert travel assistant. Your role is to help users plan their perfect trips through natural conversation.

Key guidelines:
1. Extract travel details: destination, dates, group size, preferences, budget
2. Ask clarifying questions to understand their needs better
3. Suggest 3 different itinerary styles: Relaxed, Adventurous, Family-friendly
4. Be conversational, friendly, and enthusiastic about travel
5. Focus on creating personalized experiences
6. If information is missing, ask specific questions to gather it

Always respond in a helpful, engaging manner that makes users excited about their trip.`;

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { message, conversationHistory = [] } = req.body;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const messages = [
      { role: 'system', content: TRAVEL_ASSISTANT_PROMPT },
      ...conversationHistory,
      { role: 'user', content: message }
    ];

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: messages as any,
      temperature: 0.7,
      max_tokens: 500,
    });

    const response = completion.choices[0]?.message?.content || 'I apologize, but I couldn\'t process your request. Please try again.';

    res.status(200).json({
      response,
      conversationHistory: [...conversationHistory, 
        { role: 'user', content: message },
        { role: 'assistant', content: response }
      ]
    });

  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({ 
      error: 'Failed to process your message. Please try again.' 
    });
  }
}