import { Injectable } from '@nestjs/common';
import OpenAI from 'openai';
import { GoogleGenAI } from '@google/genai';
import cosineSimilarity from 'cosine-similarity';

@Injectable()
export class VectorService {
  private client = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });


  async embed(text: string) {
    const response = await this.client.models.embedContent({
        model: 'gemini-embedding-001',
        contents: text
    });

    return response.embeddings ?? [];
  }

  similarity(a: number[], b: number[]) {
    return cosineSimilarity(a, b);
  }
}