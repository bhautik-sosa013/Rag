import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';

@Injectable()
export class ExtractionService {
  
  private openai = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
  });

  async extract(text: string) {
    const prompt = `
        Extract entities and relationships between the entities.
        
        Return ONLY valid JSON. Do NOT include \`\`\`json fences or backticks.
        {
        "entities": [{"id": "...", "type": "...", "description": "..."}],
        "relationships": [
            {"source": "...", "target": "...", "relation": "..."}
        ]
        }

        Text:
        ${text}
    `;

    const response = await this.openai.chat.completions.create({
      model: 'gemini-2.5-flash',
      temperature: 0,
      messages: [{ role: 'user', content: prompt }],
    });

    return JSON.parse(response?.choices[0]?.message?.content ?? "");
  }
}
