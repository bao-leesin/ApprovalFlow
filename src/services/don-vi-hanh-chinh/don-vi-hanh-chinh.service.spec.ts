import { Test, TestingModule } from '@nestjs/testing';
import { DonViHanhChinhService } from './don-vi-hanh-chinh.service';

describe('DonViHanhChinhService', () => {
  let service: DonViHanhChinhService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DonViHanhChinhService],
    }).compile();

    service = module.get<DonViHanhChinhService>(DonViHanhChinhService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
