import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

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
  min: number;

  @Prop({ required: true })
  max: number;
}

@Schema({ _id: false })
class QuyLuat {
  @Prop({ required: false })
  parentId?: String;

  @Prop({ required: false })
  greaterThan?: number;

  @Prop({ required: false })
  greaterThanOrEqual?: number;

  @Prop({ required: false })
  maxLength?: number;

  @Prop({ required: false })
  notNull?: boolean;

  @Prop({ type: Range, required: false })
  range?: Range;

  @Prop({ type: [Number], required: false, default: undefined })
  option?: number [];

  @Prop({ type: [String], required: false, default: undefined })
  total?: String [];
}

@Schema({ _id: false })
class TruongThongTin {
  @Prop({ required: true })
  IDTruong: string;

  @Prop({ required: true })
  TenTruong: string;

  @Prop({ required: true, enum: LoaiGiaTri })
  LoaiGiaTri: LoaiGiaTri;

  @Prop({ required: true })
  Cap: number;

  @Prop({ type: QuyLuat, required: true })
  QuyLuat: QuyLuat;
}

@Schema({collection: 'report_structure'})
export class LoaiBaoCao extends Document {
  @Prop({ required: true })
  IDBaoCao: string;

  @Prop({ required: true })
  TenBaoCao: string;

  @Prop({ required: true })
  CapBaoCao: number;

  @Prop({ required: true })
  TenLuuTru: String;

  @Prop({ type: [TruongThongTin], required: true })
  DinhNghiaTruong: TruongThongTin[];

  @Prop({ required: true, enum: TrangThaiBaoCao })
  TrangThaiBaoCao: TrangThaiBaoCao;
}

export const LoaiBaoCaoSchema = SchemaFactory.createForClass(LoaiBaoCao);
