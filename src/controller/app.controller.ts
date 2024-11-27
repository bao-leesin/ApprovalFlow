import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { LoaiBaoCaoService } from '../services/loaibaocao.service';
import { LoaiBaoCao } from '../models/LoaiBaoCao.schema';
import { ExternalJwtGuard } from '../validation/jwt-guard';
import { DefaultResponse } from '../models/DefaultResponse';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';

@UseGuards(ExternalJwtGuard)
@ApiBearerAuth()
@ApiTags('Quản lý loại báo cáo')
@Controller('baocao/loaibaocao')
export class LoaiBaoCaoController {
  constructor(private readonly LoaiBaoCaoService: LoaiBaoCaoService) {}

  @Post('add')
  async addLoaiBaoCao(
    @Body() LoaiBaoCao: LoaiBaoCao,
  ): Promise<DefaultResponse> {
    await this.LoaiBaoCaoService.create(LoaiBaoCao);
    // Nếu ko dính exception thì coi như thêm mới thành công
    return DefaultResponse.success('Thêm thành công loại báo cáo mới');
  }

  @Get('all')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ): Promise<DefaultResponse> {
    const data = await this.LoaiBaoCaoService.findAll(page, limit);
    return DefaultResponse.success(data);
  }

  @Get('search')
  @ApiOperation({
    summary: 'Tìm kiếm loại báo cáo',
    description:
      'Tìm kiếm loại báo cáo theo tên báo cáo, cấp báo cáo và trạng thái báo cáo',
  })
  @ApiQuery({
    name: 'TenBaoCao',
    required: false,
    type: String,
    description: 'Truyền vào tên báo cáo',
  })
  @ApiQuery({
    name: 'CapBaoCao',
    required: false,
    type: Number,
    description: 'Truyên vào cấp của báo cáo (1,2,3)',
  })
  @ApiQuery({
    name: 'TrangThaiBaoCao',
    required: false,
    type: Number,
    description:
      'Truyền vào trạng thái báo cáo (ApDung = 1,  KhongApDung = 0,  Huy = -1)',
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
    @Query('TenBaoCao') TenBaoCao: string,
    @Query('CapBaoCao') CapBaoCao: number,
    @Query('TrangThaiBaoCao') TrangThaiBaoCao: number,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ): Promise<DefaultResponse> {
    const data = await this.LoaiBaoCaoService.search(
      TenBaoCao,
      CapBaoCao,
      TrangThaiBaoCao,
      page,
      limit,
    );
    return DefaultResponse.success(data);
  }

  @Get(':id')
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Truyền vào id của bản ghi lưu trong mongodb',
  })
  async findOne(@Param('id') id: string): Promise<DefaultResponse> {
    const data = await this.LoaiBaoCaoService.findOne(id);
    return DefaultResponse.success(data);
  }

  @Put('update/:id')
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Truyền vào id của bản ghi lưu trong mongodb',
  })
  async update(
    @Param('id') id: string,
    @Body() LoaiBaoCao: LoaiBaoCao,
  ): Promise<DefaultResponse> {
    const data = await this.LoaiBaoCaoService.update(id, LoaiBaoCao);
    console.log(data);
    return DefaultResponse.success('Cập nhật thành công');
  }

  @Delete('delete/:id')
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Truyền vào id của bản ghi lưu trong mongodb',
  })
  async delete(@Param('id') id: string): Promise<DefaultResponse> {
    const data = await this.LoaiBaoCaoService.delete(id);
    console.log(data);
    return DefaultResponse.success('Xóa thành công');
  }
}
