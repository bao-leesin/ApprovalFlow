import { Injectable,NotFoundException } from '@nestjs/common';
import { LoaiBaoCao } from '../models/LoaiBaoCao.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class LoaiBaoCaoService {
  constructor(@InjectModel(LoaiBaoCao.name) private readonly LoaiBaoCaoModel: Model<LoaiBaoCao>) {}
  
  async create(LoaiBaoCao: LoaiBaoCao): Promise<{TrangThaiGui: Number, MoTa: String, NoiDung: String}> {
    try{
      const newLoaiBaoCao = new this.LoaiBaoCaoModel(LoaiBaoCao);
      await newLoaiBaoCao.save();
      return { 
        TrangThaiGui: 1, 
        MoTa: "Thêm mới thành công", 
        NoiDung: ""};
    }catch(error){
      return { 
        TrangThaiGui: 0, 
        MoTa: "Thêm mới không thành công", 
        NoiDung: error.message};
    }
  }

  async findAll(page: number = 1, limit: number = 10): Promise<{TrangThaiGui: Number, MoTa: String, NoiDung: any}> {
    try {
      const skip = (page - 1) * limit;
      const total = await this.LoaiBaoCaoModel.countDocuments();
      const LoaiBaoCaos = await this.LoaiBaoCaoModel
        .find()
        .skip(skip)
        .limit(limit)
        .exec();
      return {
        TrangThaiGui: 1,
        MoTa: 'Lấy thông tin thành công',
        NoiDung: {
          data: LoaiBaoCaos,
          total: total,
          page: page,
          last_page: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      return {
        TrangThaiGui: 0,
        MoTa: 'Lấy thông tin không thành công',
        NoiDung: error.message,
      };
    }
  }

  // Phương thức tìm kiếm gần đúng
  async search(query: string, page: number = 1, limit: number = 10): Promise<{TrangThaiGui: Number, MoTa: String, NoiDung: any}> {
    const regex = new RegExp(query, 'i'); // Tạo regex cho tìm kiếm không phân biệt chữ hoa chữ thường
    const skip = (page - 1) * limit;
    try {
      const total = await this.LoaiBaoCaoModel
      .countDocuments({
        $or: [
          { TenBaoCao: regex },
        ],
      });
      const LoaiBaoCaos = await this.LoaiBaoCaoModel
      .find({
        $or: [
          { TenBaoCao: regex },
        ],
      })
      .skip(skip)
      .limit(limit)
      .exec();
      //Trả về kết quả
      return {
        TrangThaiGui: 1,
        MoTa: 'Lấy thông tin thành công',
        NoiDung: {
          data: LoaiBaoCaos,
          total: total,
          page: page,
          last_page: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      return {
        TrangThaiGui: 0,
        MoTa: 'Lấy thông tin không thành công',
        NoiDung: error.message,
      }
    }
  }

  async findOne(id: string): Promise<{ TrangThaiGui: Number, MoTa: String, NoiDung: any }> {
    try {
      await this.LoaiBaoCaoModel.findById(id).exec();
      return {
        TrangThaiGui: 1,
        MoTa: 'Tìm đối tượng thành công',
        NoiDung: '',
       };
    } catch (error) {
      return { 
        TrangThaiGui: 0,
        MoTa: 'Tìm đối tượng không thành công',
        NoiDung: error.message,
       };
    }
  }

  async update(id: string, LoaiBaoCao: LoaiBaoCao): Promise<{ TrangThaiGui: Number, MoTa: String, NoiDung: any }> {
    try {
      await this.LoaiBaoCaoModel.findByIdAndUpdate(id, LoaiBaoCao, {new: true}).exec();
      return { 
        TrangThaiGui: 1,
        MoTa: 'Cập nhật thành công',
        NoiDung: ''
       };
    } catch (error) {
      return { 
        TrangThaiGui: 0,
        MoTa: 'Cập nhật không thành công',
        NoiDung: error.message
       };
    }
  }

  async delete(id: string): Promise<{ TrangThaiGui: Number, MoTa: String, NoiDung: any }> {
    try {
      await this.LoaiBaoCaoModel.findByIdAndDelete(id).exec();
      return { 
        TrangThaiGui: 1,  
        MoTa: 'Xóa đối tượng thành công', 
        NoiDung: ''
      };
    } catch (error) {
      return { 
        TrangThaiGui: 0,  
        MoTa: 'Xóa đối tượng không thành công', 
        NoiDung: error.message 
      };
    }
  }
}
