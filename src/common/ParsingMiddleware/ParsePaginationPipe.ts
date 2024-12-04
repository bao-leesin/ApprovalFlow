// src/pipes/parse-pagination.pipe.ts
import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';

@Injectable()
export class ParsePaginationPipe implements PipeTransform {
  transform(value: any) {
    const page = parseInt(value.page, 10) || 1;
    const limit = parseInt(value.limit, 10) || 10;

    if (page <= 0 || limit <= 0) {
      throw new BadRequestException('Page and limit must be positive integers');
    }

    return { page, limit };
  }
}
