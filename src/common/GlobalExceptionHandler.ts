import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { LogService } from '../services/log.service';
import { DefaultResponse } from '../models/DefaultResponse';
import { HttpAdapterHost } from '@nestjs/core';
@Injectable()
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(
    private readonly logService: LogService,
    private readonly httpAdapterHost: HttpAdapterHost,
  ) {}

  // Các exception diễn ra trong quá trình thực thi sẽ được bắt ở đây
  // Nếu exception là HttpException, có thể là các lỗi authen, bad request, ... Nên sẽ báo lỗi cụ thể hơn dựa trên trang thái của exception
  // Nếu exception không phải là HttpException, sẽ báo lỗi 500 và cần dev xử lý nên ko báo lỗi cụ thể
  async catch(exception: Error, host: ArgumentsHost) {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    let businessMessage = 'Không thể thực thi, liên hệ quản trị';
    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    if (exception instanceof HttpException) {
      businessMessage =
        'Có lỗi xảy ra, vui lòng thử lại sau hoặc liên hệ quản trị';
      await this.logService.logException(
        HttpException.name,
        exception,
        status,
        {
          url: request.url,
          method: request.method,
          headers: request.headers,
          body: request.body,
          query: request.query,
        },
      );
    } else if (exception instanceof Error) {
      await this.logService.logException(
        exception.name,
        exception,
        status,
        httpAdapter.getRequestUrl(ctx.getRequest()),
      );
    } else {
      await this.logService.logException(
        'UnknownException',
        new Error('Unknown exception occurred'),
        status,
        httpAdapter.getRequestUrl(ctx.getRequest()),
      );
    }

    response
      .status(status)
      .json(DefaultResponse.error(businessMessage, exception.message));
  }
}
