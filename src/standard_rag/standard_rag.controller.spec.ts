import { Test, TestingModule } from '@nestjs/testing';
import { StandardRagController } from './standard_rag.controller';

describe('StandardRagController', () => {
  let controller: StandardRagController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StandardRagController],
    }).compile();

    controller = module.get<StandardRagController>(StandardRagController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
