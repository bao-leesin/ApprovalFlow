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
import { LoaiBaoCaoService } from './services/loaibaocao.service';
import { LoaiBaoCao } from './models/LoaiBaoCao.schema';
import { ExternalJwtGuard } from './validation/jwt-guard';
import { DefaultResponse } from './models/DefaultResponse';

@UseGuards(ExternalJwtGuard)
@Controller('baocao/loaibaocao')
export class LoaiBaoCaoController {
  constructor(private readonly LoaiBaoCaoService: LoaiBaoCaoService) {}

  @Post('add')
  async addLoaiBaoCao(
    @Body() LoaiBaoCao: LoaiBaoCao,
  ): Promise<DefaultResponse> {
    const data = await this.LoaiBaoCaoService.create(LoaiBaoCao);
    console.log(data);
    return DefaultResponse.success('Thêm mới thành công');
  }

  @Get('all')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ): Promise<DefaultResponse> {
    const data = await this.LoaiBaoCaoService.findAll(page, limit);
    console.log(data);
    return DefaultResponse.success(data);
  }

  @Get('search')
  async search(
    @Query('query') query: string,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ): Promise<DefaultResponse> {
    const data = await this.LoaiBaoCaoService.search(query, page, limit);
    return DefaultResponse.success(data);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<DefaultResponse> {
    const data = await this.LoaiBaoCaoService.findOne(id);
    return DefaultResponse.success(data);
  }

  @Put('update/:id')
  async update(
    @Param('id') id: string,
    @Body() LoaiBaoCao: LoaiBaoCao,
  ): Promise<DefaultResponse> {
    const data = await this.LoaiBaoCaoService.update(id, LoaiBaoCao);
    console.log(data);
    return DefaultResponse.success('Cập nhật thành công');
  }

  @Delete('delete/:id')
  async delete(@Param('id') id: string): Promise<DefaultResponse> {
    const data = await this.LoaiBaoCaoService.delete(id);
    console.log(data);
    return DefaultResponse.success('Xóa thành công');
  }
}
