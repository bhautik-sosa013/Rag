import { Body, Controller, Post } from '@nestjs/common';
import { StandardRagService } from './standard_rag.service';

@Controller('standard-rag')
export class StandardRagController {
  constructor(private ragService: StandardRagService) {}

  @Post('ingest')
  async ingest(@Body('text') text: string) {
    await this.ragService.ingest(text);
    return { message: "Data indexed successfully..."}
  }

  @Post('ask')
  async ask(@Body('query') query: string) {
    console.log("🚀 ~ StandardRagController ~ ask ~ query:", query)
    
    return this.ragService.ask(query);
  }
}
