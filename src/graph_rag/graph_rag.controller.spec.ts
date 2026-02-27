import { Test, TestingModule } from '@nestjs/testing';
import { GraphRagController } from './graph_rag.controller';

describe('GraphRagController', () => {
  let controller: GraphRagController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GraphRagController],
    }).compile();

    controller = module.get<GraphRagController>(GraphRagController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
