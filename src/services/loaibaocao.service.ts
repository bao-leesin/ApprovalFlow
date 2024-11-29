import { Injectable } from '@nestjs/common';
import { LoaiBaoCao } from '../models/LoaiBaoCao.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { DefaultResponse } from '../models/DefaultResponse';
@Injectable()
export class LoaiBaoCaoService {
  constructor(
    @InjectModel(LoaiBaoCao.name)
    private readonly LoaiBaoCaoModel: Model<LoaiBaoCao>,
  ) {}

  // Tạo mới loại báo cáo
  async create(LoaiBaoCao: LoaiBaoCao): Promise<DefaultResponse> {
    //Kiểm tra trùng IDBaoCao và LuuTru
    const filter = {
      $or: [{ IDBaoCao: LoaiBaoCao.IDBaoCao }, { LuuTru: LoaiBaoCao.LuuTru }],
    };
    const total = await this.LoaiBaoCaoModel.countDocuments(filter);
    if (total > 0) {
      return DefaultResponse.failure('IDBaoCao hoặc LuuTru bi trùng');
    } else {
      const newLoaiBaoCao = new this.LoaiBaoCaoModel(LoaiBaoCao);
      await newLoaiBaoCao.save();
      return DefaultResponse.success('Thêm mới thành công');
    }
  }

  // Lấy tất cả loại báo cáo với phân trang
  async findAll(
    page: number = 1,
    limit: number = 10,
  ): Promise<DefaultResponse> {
    const skip = (page - 1) * limit;
    const total = await this.LoaiBaoCaoModel.countDocuments();
    const LoaiBaoCaos = await this.LoaiBaoCaoModel.find()
      .skip(skip)
      .limit(limit)
      .exec();

    return DefaultResponse.success({
      data: LoaiBaoCaos,
      total: total,
      page: page,
      last_page: Math.ceil(total / limit),
    });
  }

  // Tìm kiếm loại báo cáo theo chuỗi query
  async search(
    TenBaoCao: string | null,
    CapBaoCao: number | null,
    TrangThaiBaoCao: number | null,
    page: number = 1,
    limit: number = 10,
  ): Promise<DefaultResponse> {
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

    return DefaultResponse.success({
      data: LoaiBaoCaos,
      total: total,
      page: page,
      last_page: Math.ceil(total / limit),
    });
  }

  // Tìm loại báo cáo theo ID
  async findOne(id: string): Promise<DefaultResponse> {
    const loaiBaoCao = await this.LoaiBaoCaoModel.findById(id).exec();
    loaiBaoCao.DinhNghiaTruong.sort((a, b) => a.ViTri - b.ViTri);
    if (!loaiBaoCao) {
      return DefaultResponse.failure('Không tìm thấy đối tượng');
    }
    return DefaultResponse.success(loaiBaoCao);
  }

  // Cập nhật loại báo cáo theo ID
  async update(id: string, LoaiBaoCao: LoaiBaoCao): Promise<DefaultResponse> {
    //Kiểm tra chống trùng IDBaoCao và LuuTru
    const checkExists = await this.LoaiBaoCaoModel.findOne({
      $and: [
        { _id: { $ne: id } },
        {
          $or: [
            { IDBaoCao: LoaiBaoCao.IDBaoCao },
            { LuuTru: LoaiBaoCao.LuuTru },
          ],
        },
      ],
    }).exec();
    if (checkExists) {
      return DefaultResponse.failure(
        `IDBaoCao ${LoaiBaoCao.IDBaoCao} hoặc LuuTru ${LoaiBaoCao.LuuTru} đã tồn tại`,
      );
    } else {
      const updatedLoaiBaoCao = await this.LoaiBaoCaoModel.findByIdAndUpdate(
        id,
        LoaiBaoCao,
        { new: true },
      ).exec();
      if (!updatedLoaiBaoCao) {
        return DefaultResponse.failure('Cập nhật không thành công');
      }
      return DefaultResponse.success(updatedLoaiBaoCao);
    }
  }

  // Xóa loại báo cáo theo ID
  async delete(id: string): Promise<DefaultResponse> {
    const deletedLoaiBaoCao =
      await this.LoaiBaoCaoModel.findByIdAndDelete(id).exec();
    if (!deletedLoaiBaoCao) {
      return DefaultResponse.failure('Xóa đối tượng không thành công');
    }
    return DefaultResponse.success('Xóa đối tượng thành công');
  }

  async getOneByFilter(
    filter: Record<string, any>,
  ): Promise<LoaiBaoCao | null> {
    return this.LoaiBaoCaoModel.findOne(filter).exec();
  }
}
