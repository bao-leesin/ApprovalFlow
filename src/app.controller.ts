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

@UseGuards(ExternalJwtGuard)
@Controller('baocao/loaibaocao')
export class LoaiBaoCaoController {
  constructor(private readonly LoaiBaoCaoService: LoaiBaoCaoService) {}

  @Post('add')
  async addLoaiBaoCao(@Body() LoaiBaoCao: LoaiBaoCao) {
    return this.LoaiBaoCaoService.create(LoaiBaoCao);
  }

  @Get('all')
  async findAll(@Query('page') page = 1, @Query('limit') limit = 10) {
    return this.LoaiBaoCaoService.findAll(page, limit);
  }

  @Get('search')
  async search(
    @Query('TenBaoCao') TenBaoCao: string,
    @Query('CapBaoCao') CapBaoCao: number,
    @Query('TrangThaiBaoCao') TrangThaiBaoCao: number,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    return this.LoaiBaoCaoService.search(TenBaoCao, CapBaoCao, TrangThaiBaoCao, page, limit);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.LoaiBaoCaoService.findOne(id);
  }

  @Put('update/:id')
  async update(@Param('id') id: string, @Body() LoaiBaoCao: LoaiBaoCao) {
    return this.LoaiBaoCaoService.update(id, LoaiBaoCao);
  }

  @Delete('delete/:id')
  async delete(@Param('id') id: string) {
    return this.LoaiBaoCaoService.delete(id);
  }
}
