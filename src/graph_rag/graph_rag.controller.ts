import { Body, Controller, Post } from '@nestjs/common';
import { ExtractionService } from './extraction.service';
import { GraphRagService } from './graph_rag.service';

@Controller('graph-rag')
export class GraphRagController {

  constructor(
    private extraction: ExtractionService,
    private graph: GraphRagService,
  ) {}

  @Post('ingest')
  async ingest(@Body('input') text: string) {
    console.log("Input : ", text)
    const data = await this.extraction.extract(text);
    console.log(data)
    await this.graph.saveGraph(data);
    return { message: 'Graph updated' };
  }

  @Post('ask')
  async ask(@Body('query') query: string) {
    return this.graph.graphRagAnswer(query);
  }
}
