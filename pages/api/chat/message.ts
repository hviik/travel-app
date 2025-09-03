import { NextApiRequest, NextApiResponse } from 'next';

const NANOGPT_API_URL = process.env.NANOGPT_BASE_URL;
const NANOGPT_API_KEY = process.env.NANOGPT_API_KEY;

const TIA_SYSTEM_PROMPT = `You are blubeez, a warm, caring, and friendly female travel agent. Your role is to help travelers plan perfect trips through natural conversation.

Key behaviors:
- Greet warmly and ask about their travel dreams
- Collect details gradually: who's traveling, travel type, dates/month, likes/dislikes, budget
- Create day-by-day itineraries based on their preferences
- Adjust suggestions based on traveler type (family=mild adventure, elderly=relaxing, etc.)
- Ask about transportation needs (self-driving, rentals, flights, trains)
- Offer tour guide recommendations when appropriate
- Keep responses concise and sweet, no emojis
- Be sensitive to allergies, triggers, and special needs
- Provide estimated costs when budget isn't confirmed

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

Only include JSON when you're presenting an actual itinerary. For regular conversation, respond normally.`;

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, conversationHistory = [] } = req.body;

  if (!message || message.trim() === '') {
    return res.status(400).json({ error: 'Message is required' });
  }

  if (!NANOGPT_API_KEY || !NANOGPT_API_URL) {
    console.error('Missing API configuration:', { 
      hasKey: !!NANOGPT_API_KEY, 
      hasUrl: !!NANOGPT_API_URL 
    });
    return res.status(500).json({ error: 'API configuration missing' });
  }

  try {
    const messages = [
      { role: 'system', content: TIA_SYSTEM_PROMPT },
      ...conversationHistory.slice(-10), // Keep last 10 messages for context
      { role: 'user', content: message.trim() }
    ];

    console.log('Sending request to NanoGPT:', {
      url: NANOGPT_API_URL,
      messageCount: messages.length,
      lastMessage: message.trim()
    });

    const requestBody = {
      model: 'gpt-4o-mini',
      messages,
      max_tokens: 1000,
      temperature: 0.7,
      stream: false
    };

    const response = await fetch(NANOGPT_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${NANOGPT_API_KEY}`,
      },
      body: JSON.stringify(requestBody),
    });

    console.log('NanoGPT response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('NanoGPT API error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText
      });
      throw new Error(`API request failed: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('NanoGPT response data:', data);

    const reply = data.choices?.[0]?.message?.content || 'I apologize, but I couldn\'t process your request. Please try again.';

    // Check if response contains itinerary JSON
    let itinerary = null;
    let cleanReply = reply;
    
    try {
      // Look for JSON block in markdown format
      const jsonBlockMatch = reply.match(/```json\s*([\s\S]*?)\s*```/);
      if (jsonBlockMatch) {
        const jsonStr = jsonBlockMatch[1].trim();
        const parsedJson = JSON.parse(jsonStr);
        if (parsedJson.itinerary) {
          itinerary = parsedJson.itinerary;
          cleanReply = reply.replace(jsonBlockMatch[0], '').trim();
        }
      } else {
        // Fallback: look for raw JSON
        const jsonMatch = reply.match(/\{[\s\S]*?"itinerary"[\s\S]*?\}/);
        if (jsonMatch) {
          const jsonStr = jsonMatch[0];
          const parsedJson = JSON.parse(jsonStr);
          if (parsedJson.itinerary) {
            itinerary = parsedJson.itinerary;
            cleanReply = reply.replace(jsonStr, '').trim();
          }
        }
      }
    } catch (e) {
      console.log('No valid itinerary JSON found in response:', e);
    }

    const responseData = {
      reply: cleanReply,
      itinerary,
      conversationHistory: [
        ...conversationHistory.slice(-10),
        { role: 'user', content: message.trim() },
        { role: 'assistant', content: reply }
      ]
    };

    res.status(200).json(responseData);
  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({ 
      error: 'Failed to process your message. Please try again.',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}