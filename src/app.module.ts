import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { StandardRagModule } from './standard_rag/standard_rag.module';
import { GraphRagModule } from './graph_rag/graph_rag.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot(), StandardRagModule, GraphRagModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
