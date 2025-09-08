interface NanoGPTMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface NanoGPTRequest {
  model: string;
  messages: NanoGPTMessage[];
  max_tokens: number;
  temperature: number;
  stream: boolean;
}

interface NanoGPTResponse {
  choices: {
    message: {
      content: string;
      role: string;
    };
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export class NanoGPTClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey: string, baseUrl: string) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
  }

  async chat(
    messages: NanoGPTMessage[],
    options: {
      model?: string;
      maxTokens?: number;
      temperature?: number;
    } = {}
  ): Promise<string> {
    const requestBody: NanoGPTRequest = {
      model: options.model || 'gpt-4o-mini',
      messages,
      max_tokens: options.maxTokens || 1000,
      temperature: options.temperature || 0.7,
      stream: false,
    };

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`NanoGPT API error: ${response.status} - ${errorText}`);
    }

    const data: NanoGPTResponse = await response.json();
    return data.choices?.[0]?.message?.content || '';
  }

  async chatWithContext(
    systemPrompt: string,
    userMessage: string,
    conversationHistory: NanoGPTMessage[] = [],
    options: {
      model?: string;
      maxTokens?: number;
      temperature?: number;
      maxHistoryLength?: number;
    } = {}
  ): Promise<string> {
    const messages: NanoGPTMessage[] = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-(options.maxHistoryLength || 10)),
      { role: 'user', content: userMessage },
    ];

    return this.chat(messages, options);
  }
}