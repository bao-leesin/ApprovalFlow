import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import * as mongoose from 'mongoose'; // Import mongoose để sử dụng ObjectId
import { Connection } from 'mongoose';
import { DefaultResponse } from '../models/DefaultResponse';

@Injectable()
export class DynamicDataService {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  // Hàm chèn dữ liệu mới vào một collection chỉ định
  async insertData(
    collectionName: string,
    data: any,
  ): Promise<DefaultResponse> {
    const collection = this.connection.collection(collectionName);
    const result = await collection.insertOne(data);
    // Nếu dữ liệu được thêm thành công, trả về DefaultResponse với trạng thái thành công
    return result.acknowledged
      ? DefaultResponse.success('Dữ liệu đã được thêm thành công')
      : DefaultResponse.failure('Không thể thêm dữ liệu');
  }

  // Hàm cập nhật dữ liệu theo _id trong collection chỉ định
  async updateData(
    collectionName: string,
    id: string,
    data: any,
  ): Promise<DefaultResponse> {
    const collection = this.connection.collection(collectionName);
    const result = await collection.updateOne(
      { _id: new mongoose.Types.ObjectId(id) }, // Sử dụng mongoose.Types.ObjectId(id)
      { $set: data },
    );
    if (result.modifiedCount > 0) {
      // Nếu có bản ghi được cập nhật, trả về thành công
      return DefaultResponse.success('Cập nhật dữ liệu thành công');
    } else {
      // Nếu không có gì thay đổi, trả về thông báo thất bại
      return DefaultResponse.failure('Không có bản ghi nào được cập nhật');
    }
  }

  // Hàm xóa dữ liệu theo _id trong collection chỉ định
  async deleteData(
    collectionName: string,
    id: string,
  ): Promise<DefaultResponse> {
    const collection = this.connection.collection(collectionName);
    const result = await collection.deleteOne({
      _id: new mongoose.Types.ObjectId(id),
    });
    if (result.deletedCount > 0) {
      return DefaultResponse.success('Xóa dữ liệu thành công');
    } else {
      return DefaultResponse.failure('Không có bản ghi nào được xóa');
    }
  }

  // Lấy toàn bộ dữ liệu theo phân trang
  async getAllData(
    collectionName: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<DefaultResponse> {
    const collection = this.connection.collection(collectionName);
    const skip = (page - 1) * limit;
    const data = await collection.find().skip(skip).limit(limit).toArray();
    // Trả về dữ liệu và thông báo thành công
    return DefaultResponse.success(
      'Lấy dữ liệu thành công: ' + data.length + ' bản ghi',
    );
  }

  // Tìm kiếm theo một trường thông tin gần đúng hoặc theo khoảng thời gian
  async search(
    collectionName: string,
    field: string | null, // Tên trường (hoặc null nếu tìm theo khoảng thời gian)
    value: string | null, // Giá trị tìm kiếm gần đúng
    dateField: string | null, // Tên trường ngày tháng (hoặc null nếu không tìm theo ngày tháng)
    startDate: Date | null, // Ngày bắt đầu (hoặc null nếu không tìm theo ngày)
    endDate: Date | null, // Ngày kết thúc (hoặc null nếu không tìm theo ngày)
    page: number = 1, // Số trang
    limit: number = 10, // Số lượng tài liệu mỗi trang
  ): Promise<DefaultResponse> {
    try {
      const collection = this.connection.collection(collectionName);
      const skip = (page - 1) * limit;
      const query: any = {};
      if (field && value) {
        query[field] = { $regex: new RegExp(value, 'i') }; // Tìm kiếm gần đúng
      }
      if (dateField && startDate && endDate) {
        query[dateField] = {
          $gte: startDate,
          $lte: endDate,
        };
      }
      const data = await collection
        .find(query)
        .skip(skip)
        .limit(limit)
        .toArray();
      // Trả về kết quả tìm kiếm
      return DefaultResponse.success(`Tìm thấy ${data.length} bản ghi`);
    } catch (error) {
      return DefaultResponse.error('Lỗi khi tìm kiếm dữ liệu', error.message);
    }
  }

  async getDataBySystemId(collectionName: string, id: string): Promise<object> {
    const collection = this.connection.collection(collectionName);
    const data = await collection.findOne({
      _id: new mongoose.Types.ObjectId(id),
    });
    return data;
  }
}
