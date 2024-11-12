import { Injectable } from '@nestjs/common';
import { LoaiBaoCao } from '../models/LoaiBaoCao.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { DefaultResponse } from '../models/DefaultResponse';

@Injectable()
export class LoaiBaoCaoService {
  constructor(@InjectModel(LoaiBaoCao.name) private readonly LoaiBaoCaoModel: Model<LoaiBaoCao>) {}

  // Tạo mới loại báo cáo
  async create(LoaiBaoCao: LoaiBaoCao): Promise<DefaultResponse> {
    try {
      const newLoaiBaoCao = new this.LoaiBaoCaoModel(LoaiBaoCao);
      await newLoaiBaoCao.save();
      return DefaultResponse.success('Thêm mới thành công');
    } catch (error) {
      return DefaultResponse.error('Thêm mới không thành công', error.message);
    }
  }

  // Lấy tất cả loại báo cáo với phân trang
  async findAll(page: number = 1, limit: number = 10): Promise<DefaultResponse> {
    try {
      const skip = (page - 1) * limit;
      const total = await this.LoaiBaoCaoModel.countDocuments();
      const LoaiBaoCaos = await this.LoaiBaoCaoModel
        .find()
        .skip(skip)
        .limit(limit)
        .exec();

      return DefaultResponse.success({
        data: LoaiBaoCaos,
        total: total,
        page: page,
        last_page: Math.ceil(total / limit),
      });
    } catch (error) {
      return DefaultResponse.error('Lấy thông tin không thành công', error.message);
    }
  }

  // Tìm kiếm loại báo cáo theo chuỗi query
  async search(query: string, page: number = 1, limit: number = 10): Promise<DefaultResponse> {
    const regex = new RegExp(query, 'i'); // Tạo regex cho tìm kiếm không phân biệt chữ hoa chữ thường
    const skip = (page - 1) * limit;

    try {
      const total = await this.LoaiBaoCaoModel
        .countDocuments({
          $or: [{ TenBaoCao: regex }],
        });
      const LoaiBaoCaos = await this.LoaiBaoCaoModel
        .find({
          $or: [{ TenBaoCao: regex }],
        })
        .skip(skip)
        .limit(limit)
        .exec();

      return DefaultResponse.success({
        data: LoaiBaoCaos,
        total: total,
        page: page,
        last_page: Math.ceil(total / limit),
      });
    } catch (error) {
      return DefaultResponse.error('Lấy thông tin không thành công', error.message);
    }
  }

  // Tìm loại báo cáo theo ID
  async findOne(id: string): Promise<DefaultResponse> {
    try {
      const loaiBaoCao = await this.LoaiBaoCaoModel.findById(id).exec();
      if (!loaiBaoCao) {
        return DefaultResponse.failure('Không tìm thấy đối tượng');
      }
      return DefaultResponse.success(loaiBaoCao);
    } catch (error) {
      return DefaultResponse.error('Tìm đối tượng không thành công', error.message);
    }
  }

  // Cập nhật loại báo cáo theo ID
  async update(id: string, LoaiBaoCao: LoaiBaoCao): Promise<DefaultResponse> {
    try {
      const updatedLoaiBaoCao = await this.LoaiBaoCaoModel.findByIdAndUpdate(id, LoaiBaoCao, { new: true }).exec();
      if (!updatedLoaiBaoCao) {
        return DefaultResponse.failure('Cập nhật không thành công');
      }
      return DefaultResponse.success(updatedLoaiBaoCao);
    } catch (error) {
      return DefaultResponse.error('Cập nhật không thành công', error.message);
    }
  }

  // Xóa loại báo cáo theo ID
  async delete(id: string): Promise<DefaultResponse> {
    try {
      const deletedLoaiBaoCao = await this.LoaiBaoCaoModel.findByIdAndDelete(id).exec();
      if (!deletedLoaiBaoCao) {
        return DefaultResponse.failure('Xóa đối tượng không thành công');
      }
      return DefaultResponse.success('Xóa đối tượng thành công');
    } catch (error) {
      return DefaultResponse.error('Xóa đối tượng không thành công', error.message);
    }
  }
}
