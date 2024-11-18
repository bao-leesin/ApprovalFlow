import { HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Log } from '../models/Log.schema';

@Injectable()
export class LogService {
  constructor(@InjectModel(Log.name) private readonly logModel: Model<Log>) {}

  async logException(
    operation: string,
    exception: Error,
    status: HttpStatus,
    context?: any,
  ): Promise<Log> {
    const newLog = new this.logModel({
      operation,
      status: status,
      error: exception.message,
      stackTrace: exception.stack,
      context,
      timestamp: new Date().setHours(new Date().getHours() + 7),
    });
    return newLog.save();
  }
}
