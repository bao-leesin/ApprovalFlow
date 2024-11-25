import { Schema, Document } from 'mongoose';

export class ExceptionLog extends Document {
  timestamp: Date;
  operation: string;
  status: string;
  error?: string;
  stackTrace?: string;
  context?: any;
}

export class ReportDataLog extends Document {
  context: any;
}

export const LogSchema = new Schema<ExceptionLog>({
  timestamp: { type: Date, default: Date.now },
  operation: { type: String, required: true },
  status: { type: String, required: true },
  error: { type: String },
  stackTrace: { type: String },
  context: { type: Schema.Types.Mixed },
});

export const ReportDataLogSchema = new Schema<ReportDataLog>({
  context: { type: Schema.Types.Mixed },
});
