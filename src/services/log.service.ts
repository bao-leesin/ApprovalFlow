import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ExceptionLog, ReportDataLog } from '../models/Log.schema';

@Injectable()
export class LogService {
  constructor(
    @InjectModel(ExceptionLog.name)
    private readonly exceptionLogModel: Model<ExceptionLog>,
    @InjectModel(ReportDataLog.name)
    private readonly reportDataLogModel: Model<ReportDataLog>,
  ) {}

  async logException(
    operation: string,
    exception: Error,
    status: HttpStatus,
    context?: any,
  ): Promise<ExceptionLog> {
    const newLog = new this.exceptionLogModel({
      operation,
      status: status,
      error: exception.message,
      stackTrace: exception.stack,
      context,
      timestamp: new Date().setHours(new Date().getHours() + 7),
    });
    return newLog.save();
  }

  async logReportData(context: any): Promise<ReportDataLog> {
    const newLog = new this.reportDataLogModel({
      context,
    });
    return newLog.save();
  }
}
