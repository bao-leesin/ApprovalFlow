import { Document, SchemaTypes } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ collection: 'exception_logs' })
export class ExceptionLog extends Document {
  @Prop({ type: Date, required: true })
  timestamp: Date;

  @Prop({ type: String, required: true })
  operation: string;

  @Prop({ type: String, required: true })
  status: string;

  @Prop({ type: String })
  error?: string;

  @Prop({ type: String })
  stackTrace?: string;

  @Prop({ type: SchemaTypes.Mixed })
  context?: Record<string, any>;
}

@Schema({ collection: 'report_data_logs' })
export class ReportDataLog extends Document {
  @Prop({ type: SchemaTypes.Mixed })
  content?: Record<string, any>;
}

export const ExceptionLogSchema = SchemaFactory.createForClass(ExceptionLog);
export const ReportDataLogSchema = SchemaFactory.createForClass(ReportDataLog);
