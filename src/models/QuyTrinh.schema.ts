import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

enum TrangThaiQuyTrinh {
    ApDung = 1,
    KhongApDung = 0,
    Huy = -1,
  }

@Schema({ _id: false })
export class Quyen {
  @Prop({ required: true })
  @ApiPropertyOptional({description: 'Mã quyền',  type: String })
  IDQuyen: string;

  @Prop({ required: true })
  @ApiPropertyOptional({description: 'Tên quyền',  type: String })
  TenQuyen: string;

  @Prop({ required: true })
  @ApiPropertyOptional({description: 'Mã bước đích',  type: String })
  IDBuocDich: string;

  @Prop({ type: [String], required: true })
  @ApiPropertyOptional({description: 'Danh sách quyền người dùng được tác động',  type: [String] })
  DanhSachQuyenNguoiDung: string[];
}

@Schema({ _id: false })
export class Buoc {
  @Prop({ required: true })
  @ApiPropertyOptional({description: 'Mã bước',  type: String })
  IDBuoc: string;

  @Prop({ required: true })
  @ApiPropertyOptional({description: 'Tên bước',  type: String })
  TenBuoc: string;

  @Prop({ type: [Quyen], required: true })
  @ApiPropertyOptional({description: 'Danh sách quyền',  type: [Quyen] })
  DanhSachQuyen: Quyen[];
}

@Schema()
export class QuyTrinh extends Document {
  @Prop({ required: true })
  @ApiPropertyOptional({description: 'Mã quy trình',  type: String })
  IDQuyTrinh: string;

  @Prop({ required: true })
  @ApiPropertyOptional({description: 'Tên quy trình',  type: String })
  TenQuyTrinh: string;

  @Prop({ required: true })
  @ApiPropertyOptional({description: 'Cấp sử dụng',  type: Number })
  CapSuDung: number;  

  @Prop({ required: true })
  @ApiPropertyOptional({description: 'Trạng thái sử dụng',  type: String })
  TrangThaiQuyTrinh: TrangThaiQuyTrinh;

  @Prop({ type: [Buoc], required: true })
  @ApiPropertyOptional({description: 'Danh sách cấu hình các bước',  type: [Buoc] })
  CacBuoc: Buoc[];
}

export const QuyTrinhSchema = SchemaFactory.createForClass(QuyTrinh);

