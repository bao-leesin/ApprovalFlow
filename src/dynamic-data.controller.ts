import { Controller, Post, Body, Param, Get, Query, Delete } from '@nestjs/common';
import { DynamicDataService } from './services/dynamic-data.service';
import { DefaultResponse } from './models/DefaultResponse';

@Controller('dynamic-data')
export class DynamicDataController {
  constructor(private readonly dynamicDataService: DynamicDataService) {}

  // Chèn dữ liệu mới vào collection chỉ định
  @Post('insert/:collectionName')
  async insertData(
    @Param('collectionName') collectionName: string,
    @Body() data: any,
  ): Promise<DefaultResponse> {
    return this.dynamicDataService.insertData(collectionName, data);
  }

  // Cập nhật dữ liệu theo _id trong collection chỉ định
  @Post('update/:collectionName/:id')
  async updateData(
    @Param('collectionName') collectionName: string,
    @Param('id') id: string,
    @Body() data: any,
  ): Promise<DefaultResponse> {
    return this.dynamicDataService.updateData(collectionName, id, data);
  }

  // Xóa dữ liệu theo _id trong collection chỉ định
  @Delete('delete/:collectionName/:id')
  async deleteData(
    @Param('collectionName') collectionName: string,
    @Param('id') id: string,
  ): Promise<DefaultResponse> {
    return this.dynamicDataService.deleteData(collectionName, id);
  }

  // Lấy tất cả dữ liệu theo phân trang
  @Get('all/:collectionName')
  async getAllData(
    @Param('collectionName') collectionName: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<DefaultResponse> {
    return this.dynamicDataService.getAllData(collectionName, page, limit);
  }

  // Tìm kiếm theo trường thông tin gần đúng hoặc theo khoảng thời gian
  @Get('search/:collectionName')
  async search(
    @Param('collectionName') collectionName: string,
    @Query('field') field: string | null,
    @Query('value') value: string | null,
    @Query('dateField') dateField: string | null,
    @Query('startDate') startDate: Date | null,
    @Query('endDate') endDate: Date | null,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<DefaultResponse> {
    return this.dynamicDataService.search(
      collectionName,
      field,
      value,
      dateField,
      startDate,
      endDate,
      page,
      limit,
    );
  }
}
