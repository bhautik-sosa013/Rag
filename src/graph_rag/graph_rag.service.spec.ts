import { Test, TestingModule } from '@nestjs/testing';
import { GraphRagService } from './graph_rag.service';

describe('GraphRagService', () => {
  let service: GraphRagService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GraphRagService],
    }).compile();

    service = module.get<GraphRagService>(GraphRagService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
