import { Injectable } from '@nestjs/common';
import { LoaiBaoCao } from '../models/LoaiBaoCao.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class LoaiBaoCaoService {
  constructor(
    @InjectModel(LoaiBaoCao.name)
    private readonly LoaiBaoCaoModel: Model<LoaiBaoCao>,
  ) {}

  // Tạo mới loại báo cáo
  async create(LoaiBaoCao: LoaiBaoCao): Promise<LoaiBaoCao> {
    const newLoaiBaoCao = new this.LoaiBaoCaoModel(LoaiBaoCao);
    return newLoaiBaoCao.save();
  }

  // Lấy tất cả các loại báo cáo với phân trang
  async findAll(
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: LoaiBaoCao[];
    total: number;
    page: number;
    last_page: number;
  }> {
    const skip = (page - 1) * limit;
    const total = await this.LoaiBaoCaoModel.countDocuments();
    const LoaiBaoCaos = await this.LoaiBaoCaoModel.find()
      .skip(skip)
      .limit(limit)
      .exec();

    return {
      data: LoaiBaoCaos,
      total: total,
      page: page,
      last_page: Math.ceil(total / limit),
    };
  }

  // Tìm kiếm loại báo cáo theo chuỗi truy vấn
  async search(
    query: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: LoaiBaoCao[];
    total: number;
    page: number;
    last_page: number;
  }> {
    const regex = new RegExp(query, 'i'); // Tạo regex để tìm kiếm không phân biệt chữ hoa chữ thường
    const skip = (page - 1) * limit;
    const total = await this.LoaiBaoCaoModel.countDocuments({
      $or: [{ TenBaoCao: regex }],
    });
    const LoaiBaoCaos = await this.LoaiBaoCaoModel.find({
      $or: [{ TenBaoCao: regex }],
    })
      .skip(skip)
      .limit(limit)
      .exec();

    return {
      data: LoaiBaoCaos,
      total: total,
      page: page,
      last_page: Math.ceil(total / limit),
    };
  }

  // Tìm loại báo cáo theo ID
  async findOne(id: string): Promise<LoaiBaoCao | null> {
    return this.LoaiBaoCaoModel.findById(id).exec();
  }

  // Cập nhật loại báo cáo theo ID
  async update(id: string, LoaiBaoCao: LoaiBaoCao): Promise<LoaiBaoCao | null> {
    return this.LoaiBaoCaoModel.findByIdAndUpdate(id, LoaiBaoCao, {
      new: true,
    }).exec();
  }

  // Xóa loại báo cáo theo ID
  async delete(id: string): Promise<LoaiBaoCao | null> {
    return this.LoaiBaoCaoModel.findByIdAndDelete(id).exec();
  }
}
