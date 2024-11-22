import { Test, TestingModule } from '@nestjs/testing';
import { BaocaoDataService } from './baocao-data.service';

describe('BaocaoDataService', () => {
  let service: BaocaoDataService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BaocaoDataService],
    }).compile();

    service = module.get<BaocaoDataService>(BaocaoDataService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
