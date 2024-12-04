import { Injectable } from '@nestjs/common';
import { QuyTrinh } from '../models/QuyTrinh.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { DefaultResponse } from '../models/DefaultResponse';

@Injectable()
export class QuyTrinhService {
  constructor(
    @InjectModel(QuyTrinh.name)
    private readonly QuyTrinhModel: Model<QuyTrinh>,
  ) {}

  // Tạo mới loại báo cáo
  async create(QuyTrinh: QuyTrinh): Promise<DefaultResponse> {
    const newQuyTrinh = new this.QuyTrinhModel(QuyTrinh);
    await newQuyTrinh.save();
    return DefaultResponse.success('Thêm mới thành công');
  }

  // Lấy tất cả loại báo cáo với phân trang
  async findAll(
    page: number = 1,
    limit: number = 10,
  ): Promise<DefaultResponse> {
    const skip = (page - 1) * limit;
    const total = await this.QuyTrinhModel.countDocuments();
    const QuyTrinhs = await this.QuyTrinhModel.find()
      .skip(skip)
      .limit(limit)
      .exec();

    return DefaultResponse.success({
      data: QuyTrinhs,
      total: total,
      page: page,
      last_page: Math.ceil(total / limit),
    });
  }

  // Tìm kiếm loại báo cáo theo chuỗi query
  async search(
    IDQuyTrinh: string | null,
    TenQuyTrinh: string | null,
    CapSuDung: number | null,
    TrangThaiQuyTrinh: number | null,
    page: number = 1,
    limit: number = 10,
  ): Promise<DefaultResponse> {
    const skip = (page - 1) * limit;
    // Xây dựng điều kiện tìm kiếm
    const filter: any = {};
    if (TenQuyTrinh) {
      const regex = new RegExp(TenQuyTrinh, 'i'); // Tạo regex cho tìm kiếm không phân biệt chữ hoa chữ thường
      filter.$or = [{ TenQuyTrinh: regex }];
    }
    if (IDQuyTrinh) {
      const regex = new RegExp(IDQuyTrinh, 'i'); // Tạo regex cho tìm kiếm không phân biệt chữ hoa chữ thường
      filter.$or = [{ IDQuyTrinh: regex }];
    }
    if (CapSuDung !== null && CapSuDung !== undefined) {
      filter.CapSuDung = CapSuDung;
    }
    if (TrangThaiQuyTrinh !== null && TrangThaiQuyTrinh !== undefined) {
      filter.TrangThaiQuyTrinh = TrangThaiQuyTrinh;
    }
    // Tính tổng số kết quả
    const total = await this.QuyTrinhModel.countDocuments(filter);

    // Lấy danh sách kết quả
    const QuyTrinhs = await this.QuyTrinhModel.find(filter)
      .skip(skip)
      .limit(limit)
      .exec();

    return DefaultResponse.success({
      data: QuyTrinhs,
      total: total,
      page: page,
      last_page: Math.ceil(total / limit),
    });
  }

  // Tìm loại báo cáo theo ID
  async findOne(id: string): Promise<DefaultResponse> {
    const QuyTrinh = await this.QuyTrinhModel.findById(id).exec();
    if (!QuyTrinh) {
      return DefaultResponse.failure('Không tìm thấy đối tượng');
    }
    return DefaultResponse.success(QuyTrinh);
  }

  // Cập nhật loại báo cáo theo ID
  async update(id: string, QuyTrinh: QuyTrinh): Promise<DefaultResponse> {
    const updatedQuyTrinh = await this.QuyTrinhModel.findByIdAndUpdate(
      id,
      QuyTrinh,
      { new: true },
    ).exec();
    if (!updatedQuyTrinh) {
      return DefaultResponse.failure('Cập nhật không thành công');
    }
    return DefaultResponse.success(updatedQuyTrinh);
  }

  // Xóa loại báo cáo theo ID
  async delete(id: string): Promise<DefaultResponse> {
    const deletedQuyTrinh =
      await this.QuyTrinhModel.findByIdAndDelete(id).exec();
    if (!deletedQuyTrinh) {
      return DefaultResponse.failure('Xóa đối tượng không thành công');
    }
    return DefaultResponse.success('Xóa đối tượng thành công');
  }

  // Lấy quy trinh theo ID_QuyTrinh
  async findByIDQuyTrinh(IDQuyTrinh: string): Promise<QuyTrinh> {
    return this.QuyTrinhModel.findOne({ IDQuyTrinh: IDQuyTrinh }).exec();
  }
}
