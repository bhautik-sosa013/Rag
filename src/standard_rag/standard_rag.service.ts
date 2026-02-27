import { GoogleGenAI } from '@google/genai';
import { Injectable } from '@nestjs/common';
import { DocumentStore } from './document.store';
import { VectorService } from './vector.service';
import OpenAI from 'openai';

@Injectable()
export class StandardRagService {
  private openai = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
  });

  constructor(
    private store: DocumentStore,
    private vectorService: VectorService,
  ) {}

  private splitIntoChunks(
    text: string,
    chunkSize = 500,
    overlap = 100,
  ): string[] {
    const chunks: string[] = [];
    let start = 0;

    while (start < text.length) {
      const end = start + chunkSize;
      chunks.push(text.slice(start, end));
      start += chunkSize - overlap;
    }

    return chunks;
  }

  async ingest(text: string) {
    const chunks = this.splitIntoChunks(text);
    let idx = 0;
    for (const chunk of chunks) {
      const embedding = await this.vectorService.embed(chunk);
      console.log(`chunk ${idx++} indexed...`);
      // Save to DB (example)
      await this.store.save({chunk, embedding});
    }
  }

  async ask(query: string) {
    const docs = await this.store.load();
    const queryEmbedding = (await this.vectorService.embed(query)) ?? [];

    const ranked = docs
      .map((d) => ({
        ...d,
        score: this.vectorService.similarity(
          queryEmbedding as number[],
          d.embedding,
        ),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const context = ranked.map((d:any) => d.chunk).join('\n');
    console.log("🚀 ~ StandardRagService ~ ask ~ context:", context)

    const response = await this.openai.chat.completions.create({
      model: 'gemini-2.5-flash',
      temperature: 0,
      messages: [
        {
          role: 'user',
          content: `
Answer using this context:

${context}

Question: ${query}
          `,
        },
      ],
    });

    return response.choices[0].message.content;
  }
}
