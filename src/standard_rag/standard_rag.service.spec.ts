import { Test, TestingModule } from '@nestjs/testing';
import { StandardRagService } from './standard_rag.service';

describe('StandardRagService', () => {
  let service: StandardRagService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [StandardRagService],
    }).compile();

    service = module.get<StandardRagService>(StandardRagService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
