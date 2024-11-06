import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

enum LoaiGiaTri {
  String = 'string',
  Number = 'number',
  Object = 'object',
}

enum TrangThaiBaoCao {
  ApDung = 1,
  KhongApDung = 0,
  Huy = -1,
}

@Schema({ _id: false })
class QuyLuat {
  @Prop({ required: false })
  greaterThan?: number;

  @Prop({ required: false })
  notNull?: boolean;

  @Prop({ required: false })
  range?: { min: number; max: number };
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
  QuyLuat: QuyLuat;
}

const TruongThongTinSchema = SchemaFactory.createForClass(TruongThongTin);

@Schema()
export class LoaiBaoCao extends Document {
  @Prop({ required: true })
  IDBaoCao: string;

  @Prop({ required: true })
  TenBaoCao: string;

  @Prop({ required: true })
  CapBaoCao: number;

  @Prop({ type: [TruongThongTinSchema], required: true })
  DinhNghiaTruong: TruongThongTin[];

  @Prop({ required: true, enum: TrangThaiBaoCao })
  TrangThaiBaoCao: TrangThaiBaoCao;
}

export const LoaiBaoCaoSchema = SchemaFactory.createForClass(LoaiBaoCao);
