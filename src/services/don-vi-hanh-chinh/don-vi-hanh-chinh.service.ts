import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DonViHanhChinh } from '../../models/DonViHanhChinh.schema';

@Injectable()
export class DonViHanhChinhService {
  constructor(
    @InjectModel(DonViHanhChinh.name)
    private readonly donViHanhChinhModel: Model<DonViHanhChinh>,
  ) {}

  async getAll(): Promise<DonViHanhChinh[]> {
    return this.donViHanhChinhModel.find().exec();
  }

  async getByFilter(filter: Record<string, any>): Promise<DonViHanhChinh[]> {
    return this.donViHanhChinhModel.find(filter).exec();
  }
}
