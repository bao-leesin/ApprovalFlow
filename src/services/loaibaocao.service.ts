import { Injectable } from '@nestjs/common';
import { LoaiBaoCao } from '../models/LoaiBaoCao.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { DonViHanhChinh } from '../models/DonViHanhChinh.schema';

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

  // Lấy tất cả loại báo cáo với phân trang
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

  // Tìm kiếm loại báo cáo theo chuỗi query
  async search(
    TenBaoCao: string | null,
    CapBaoCao: number | null,
    TrangThaiBaoCao: number | null,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    data: LoaiBaoCao[];
    total: number;
    page: number;
    last_page: number;
  }> {
    const skip = (page - 1) * limit;
    // Xây dựng điều kiện tìm kiếm
    const filter: any = {};
    if (TenBaoCao) {
      const regex = new RegExp(TenBaoCao, 'i'); // Tạo regex cho tìm kiếm không phân biệt chữ hoa chữ thường
      filter.$or = [{ TenBaoCao: regex }];
    }
    if (CapBaoCao !== null && CapBaoCao !== undefined) {
      filter.CapBaoCao = CapBaoCao;
    }
    if (TrangThaiBaoCao !== null && TrangThaiBaoCao !== undefined) {
      filter.TrangThaiBaoCao = TrangThaiBaoCao;
    }
    // Tính tổng số kết quả
    const total = await this.LoaiBaoCaoModel.countDocuments(filter);

    // Lấy danh sách kết quả
    const LoaiBaoCaos = await this.LoaiBaoCaoModel.find(filter)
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

  async getOneByFilter(
    filter: Record<string, any>,
  ): Promise<LoaiBaoCao | null> {
    return this.LoaiBaoCaoModel.findOne(filter).exec();
  }
}
