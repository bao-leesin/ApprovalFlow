import { ApiPropertyOptional } from '@nestjs/swagger';
import { Prop, SchemaFactory, Schema } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { IExecutionDefaultDataRule } from '../interfaces/IExcutionDefaultDataRule';

enum LoaiGiaTri {
  String = 'string',
  Number = 'number',
  Object = 'object',
  Date = 'date',
  DateTime = 'datetime',
}

enum TrangThaiBaoCao {
  ApDung = 1,
  KhongApDung = 0,
  Huy = -1,
}

@Schema({ _id: false })
class Range {
  @Prop({ required: true })
  @ApiPropertyOptional({ description: 'Giá trị nhỏ nhất có thể', type: Number })
  min: number;

  @Prop({ required: true })
  @ApiPropertyOptional({ description: 'Giá trị lớn nhất có thể', type: Number })
  max: number;
}

@Schema({ _id: false })
class QuyLuat {
  @Prop({ required: false })
  @ApiPropertyOptional({ description: 'Mã trường cha', type: String })
  parentId?: String;

  @Prop({ required: false })
  @ApiPropertyOptional({ description: 'Giá trị lớn hơn', type: Number })
  greaterThan?: number;

  @Prop({ required: false })
  @ApiPropertyOptional({
    description: 'Giá trị lớn hơn hoặc bằng',
    type: Number,
  })
  greaterThanOrEqual?: number;

  @Prop({ required: false })
  @ApiPropertyOptional({ description: 'Độ dài tối đa', type: Number })
  maxLength?: number;

  @Prop({ required: false })
  @ApiPropertyOptional({ description: 'Bắt buộc', type: Boolean })
  notNull?: boolean;

  @Prop({ type: Range, required: false })
  @ApiPropertyOptional({ description: 'Khoảng giá trị', type: Range })
  range?: Range;

  @Prop({ type: [Number], required: false, default: undefined })
  @ApiPropertyOptional({ description: 'Các giá trị được chọn', type: [Number] })
  option?: number[];

  @Prop({ type: [String], required: false, default: undefined })
  @ApiPropertyOptional({
    description: 'Giá trị bằng tổng các giá trị của các trường được liệt kê',
    type: [String],
  })
  total?: String[];

  @Prop({ type: Object, required: false })
  @ApiPropertyOptional({
    description: 'Quy luật nhập dữ liệu mặc định',
    type: Object,
  })
  defaultDataRule?: IExecutionDefaultDataRule;
}

@Schema({ _id: false })
export class TruongThongTin {
  @Prop({ required: true })
  @ApiPropertyOptional({ description: 'Mã trường', type: String })
  IDTruong: string;

  @Prop({ required: true })
  @ApiPropertyOptional({ description: 'Tên trường', type: String })
  TenTruong: string;

  @Prop({ required: true, enum: LoaiGiaTri })
  @ApiPropertyOptional({ description: 'Loại giá trị', type: String })
  LoaiGiaTri: LoaiGiaTri;

  @Prop({ required: true })
  @ApiPropertyOptional({ description: 'Cấp hiển thị', type: Number })
  Cap: number;

  @Prop({ type: QuyLuat, required: true })
  @ApiPropertyOptional({ description: 'Quy luật nhập dữ liệu', type: QuyLuat })
  QuyLuat: QuyLuat;

  @Prop({ type: Number, required: true })
  @ApiPropertyOptional({ description: 'Thứ tự hiển thị', type: Number })
  ViTri: number;

  @Prop({ type: Boolean, required: true })
  @ApiPropertyOptional({ description: 'Hiển thị', type: Boolean })
  HienThi: boolean;
}

@Schema({ collection: 'report_structure' })
export class LoaiBaoCao extends Document {
  @Prop({ required: true })
  @ApiPropertyOptional({ description: 'Mã báo cáo', type: String })
  IDBaoCao: string;

  @Prop({ required: true })
  @ApiPropertyOptional({ description: 'Tên báo cáo', type: String })
  TenBaoCao: string;

  @Prop({ required: true })
  @ApiPropertyOptional({ description: 'Cấp báo cáo', type: Number })
  CapBaoCao: number;

  @Prop({ required: true })
  @ApiPropertyOptional({
    description: 'Tên collection lưu trữ báo cáo',
    type: String,
  })
  LuuTru: string;

  @Prop({ type: [TruongThongTin], required: true })
  @ApiPropertyOptional({
    description: 'Định nghĩa chi tiết các trường thông tin',
    type: [TruongThongTin],
  })
  DinhNghiaTruong: TruongThongTin[];

  @Prop({ required: true, enum: TrangThaiBaoCao })
  @ApiPropertyOptional({ description: 'Trạng thái báo cáo', type: String })
  TrangThaiBaoCao: TrangThaiBaoCao;

  @Prop({ required: true })
  @ApiPropertyOptional({ description: 'Quy trình của báo cáo', type: String })
  IDQuyTrinh: string;
}

export const LoaiBaoCaoSchema = SchemaFactory.createForClass(LoaiBaoCao);
