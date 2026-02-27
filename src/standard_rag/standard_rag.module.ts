import { Module } from '@nestjs/common';
import { StandardRagService } from './standard_rag.service';
import { DocumentStore } from './document.store';
import { VectorService } from './vector.service';
import { StandardRagController } from './standard_rag.controller';

@Module({
  providers: [StandardRagService, DocumentStore, VectorService],
  controllers: [StandardRagController]
})
export class StandardRagModule {}
