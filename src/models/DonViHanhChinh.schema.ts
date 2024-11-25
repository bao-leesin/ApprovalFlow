import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'danh_sach_don_vi_hanh_chinh', id: true })
export class DonViHanhChinh extends Document {
  @Prop({ required: true })
  MaDinhDanh: string;

  @Prop({ required: true })
  TenCap1: string;

  @Prop({ required: true })
  TenCap2: string;

  @Prop({ required: true })
  TenCap3: string;

  @Prop({ required: true })
  MaCap1: number;

  @Prop({ required: true })
  MaCap2: number;

  @Prop({ required: true })
  MaCap3: number;

  @Prop({ required: true })
  CapHanhChinh1: number;

  @Prop({ required: true })
  CapHanhChinh2: number;

  @Prop({ required: true })
  CapHanhChinh3: number;

  @Prop({ required: false })
  TenTiengAnh?: string;
}

export const DonViHanhChinhSchema =
  SchemaFactory.createForClass(DonViHanhChinh);
