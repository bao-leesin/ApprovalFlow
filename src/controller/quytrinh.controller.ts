import {
  Controller,
  Post,
  Body,
  Get,
  Put,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { QuyTrinhService } from '../services/quytrinh.service';
import { QuyTrinh } from '../models/QuyTrinh.schema';
import { ExternalJwtGuard } from '../validation/jwt-guard';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';

@UseGuards(ExternalJwtGuard)
@ApiBearerAuth()
@ApiTags('Quản lý các quy trình duyệt báo cáo')
@Controller('baocao/quytrinh')
export class QuyTrinhController {
  constructor(private readonly QuyTrinhService: QuyTrinhService) {}

  @Post('add')
  async addQuyTrinh(@Body() QuyTrinh: QuyTrinh) {
    return this.QuyTrinhService.create(QuyTrinh);
  }

  @Get('all')
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    return this.QuyTrinhService.findAll(page, limit);
  }

  @Get('search')
  @ApiOperation({
    summary: 'Tìm kiếm quy trình',
    description: 'Tìm kiếm thông tin quy trình duyệt báo cáo',
  })
  @ApiQuery({
    name: 'IDQuyTrinh',
    required: false,
    type: String,
    description: 'Truyền vào mã quy trình',
  })
  @ApiQuery({
    name: 'TenQuyTrinh',
    required: false,
    type: String,
    description: 'Truyền vào tên quy trình',
  })
  @ApiQuery({
    name: 'CapSuDung',
    required: false,
    type: Number,
    description: 'Truyên vào cấp của quy trình (1,2,3)',
  })
  @ApiQuery({
    name: 'TrangThaiQuyTrinh',
    required: false,
    type: Number,
    description:
      'Truyền vào trạng thái quy trình (ApDung = 1,  KhongApDung = 0,  Huy = -1)',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Truyền vào phân trang hiện tại',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Truyền vào số lượng phần tử của trang',
  })
  async search(
    @Query('IDQuyTrinh') IDQuyTrinh: string,
    @Query('TenQuyTrinh') TenQuyTrinh: string,
    @Query('CapSuDung') CapSuDung: number,
    @Query('TrangThaiQuyTrinh') TrangThaiQuyTrinh: number,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.QuyTrinhService.search(
      IDQuyTrinh,
      TenQuyTrinh,
      CapSuDung,
      TrangThaiQuyTrinh,
      page,
      limit,
    );
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Truyền vào id của bản ghi lưu trong mongodb',
  })
  async findOne(@Param('id') id: string) {
    return this.QuyTrinhService.findOne(id);
  }

  @Put('update/:id')
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Truyền vào id của bản ghi lưu trong mongodb',
  })
  async update(@Param('id') id: string, @Body() QuyTrinh: QuyTrinh) {
    return this.QuyTrinhService.update(id, QuyTrinh);
  }

  @Delete('delete/:id')
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Truyền vào id của bản ghi lưu trong mongodb',
  })
  async delete(@Param('id') id: string) {
    return this.QuyTrinhService.delete(id);
  }
}
