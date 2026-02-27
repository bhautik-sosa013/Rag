import { Injectable } from '@nestjs/common';
import neo4j, { Driver } from 'neo4j-driver';
import OpenAI from 'openai';

@Injectable()
export class GraphRagService {
  private driver: Driver;

  google;
  private openai = new OpenAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/openai/',
  });

  constructor() {
    this.driver = neo4j.driver(
      process.env.NEO4J_URI || '',
      neo4j.auth.basic(
        process.env.NEO4J_USER || '',
        process.env.NEO4J_PASSWORD || '',
      ),
    );
  }

  async onModuleDestroy() {
    await this.driver.close();
  }

  async saveGraph(data: any) {
    const session = this.driver.session();

    try {
      for (const entity of data.entities) {
        await session.run(
          `
          MERGE (e:Entity {id: $id})
          SET e.name = $id,
              e.type = $type,
              e.description = $description
          `,
          entity,
        );
      }

      for (const rel of data.relationships) {
        await session.run(
          `
          MATCH (a:Entity {id: $source})
          MATCH (b:Entity {id: $target})
          MERGE (a)-[:RELATION {type: $relation}]->(b)
          `,
          rel,
        );
      }
    } finally {
      await session.close();
    }
  }

  async getSubgraph(entityName: string, depth = 2) {
    const session = this.driver.session();

    const result = await session.run(
      `
      MATCH path = (e:Entity {name: $name})-[*1..${depth}]-(related)
      RETURN path
      `,
      { name: entityName },
    );

    return result.records.map((r) => r.get('path'));
  }

  private async getAllEntityNames(): Promise<string[]> {
    const session = this.driver.session();

    const result = await session.run(`
    MATCH (e:Entity)
    RETURN e.name AS name
  `);

    await session.close();

    return result.records.map((r) => r.get('name'));
  }

  private async extractEntities(query: string): Promise<string[]> {
    const entityList = await this.getAllEntityNames();

    const res = await this.openai.chat.completions.create({
      model: 'gemini-2.5-flash',
      temperature: 0,
      messages: [
        {
          role: 'user',
          content: `
            You are given a list of valid entity names from a database.
            Valid Entities:
            ${entityList.join(', ')}

            From the question below, return ONLY the entities that appear in the list.
            Return a raw JSON array.

            Question:
            ${query}
        `,
        },
      ],
    });

    return this.safeJsonParse(res.choices[0].message.content || '')
  }

  private safeJsonParse(llmOutput: string): any {
    // Remove Markdown code fences if present
    let cleaned = llmOutput.replace(/```json/g, '').replace(/```/g, '').trim();

    // Extract only JSON array/braces if model added extra text
    const match = cleaned.match(/(\[.*\]|\{.*\})/s);
    if (!match) return [];

    try {
      return JSON.parse(match[0]);
    } catch (err) {
      console.error('Failed to parse JSON from LLM output:', cleaned);
      return [];
    }
  }

  private buildGraphContext(paths: any[]) {
    const triples = new Set<string>();

    for (const path of paths) {
      for (const s of path.segments) {
        triples.add(
          `${s.start.properties.name} -> ${s.relationship.type} -> ${s.end.properties.name}`,
        );
      }
    }

    return Array.from(triples).join('\n');
  }

  async graphRagAnswer(query: string) {
    const entities = await this.extractEntities(query);
    console.log('🚀 ~ GraphRagService ~ graphRagAnswer ~ entities:', entities);

    let allPaths: any[] = [];

    for (const entity of entities) {
      const paths = await this.getSubgraph(entity, 2);
      allPaths.push(...paths);
    }
    console.log('🚀 ~ GraphRagService ~ graphRagAnswer ~ allPaths:', allPaths);

    const context = this.buildGraphContext(allPaths);
    console.log('🚀 ~ GraphRagService ~ graphRagAnswer ~ context:', context);

    const response = await this.openai.chat.completions.create({
      model: 'gemini-2.5-flash',
      temperature: 0,
      messages: [
        {
          role: 'user',
          content: `
              You are a system that answers STRICTLY using the knowledge graph below.

              If the answer is not present, say:
              "I don't know based on the graph."

              Knowledge Graph:
              ${context}

              Question:
              ${query}

              Answer:
        `,
        },
      ],
    });

    return response.choices[0].message.content;
  }
}
