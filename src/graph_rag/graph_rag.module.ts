import { Module } from '@nestjs/common';
import { GraphRagService } from './graph_rag.service';
import { GraphRagController } from './graph_rag.controller';
import { ExtractionService } from './extraction.service';

@Module({
  providers: [GraphRagService, ExtractionService],
  controllers: [GraphRagController]
})
export class GraphRagModule {}
