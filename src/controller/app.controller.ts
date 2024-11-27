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
import { LoaiBaoCaoService } from '../services/loaibaocao.service';
import { LoaiBaoCao } from '../models/LoaiBaoCao.schema';
import { ExternalJwtGuard } from '../validation/jwt-guard';
import { DefaultResponse } from '../models/DefaultResponse';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { TypeExecutionRule } from '../interfaces/IExcutionDefaultDataRule';
import { DonViHanhChinhSchema } from '../models/DonViHanhChinh.schema';
import { TimeHelper } from '../common/helper';
import { UserInfo } from '../models/UserInfo';
import { unableData } from '../services/baocao-data.service';

@UseGuards(ExternalJwtGuard)
@ApiBearerAuth()
@ApiTags('Quản lý loại báo cáo')
@Controller('baocao/loaibaocao')
export class LoaiBaoCaoController {
  constructor(private readonly LoaiBaoCaoService: LoaiBaoCaoService) {}

  @Get('default-data-rule-templates')
  async getDefaultDataRules(): Promise<DefaultResponse> {
    return DefaultResponse.success([
      {
        type: TypeExecutionRule.database,
        listCollection: [
          {
            CollectionName: 'danh_sach_don_vi_hanh_chinh',
            ListKey: Object.keys(DonViHanhChinhSchema.paths).filter(
              (key) => key !== '_id' && key !== '__v',
            ),
          },
        ],
      },
      {
        type: TypeExecutionRule.function,
        listFunction: {
          FunctionPrototype: TimeHelper.name,
          ListFunctionKey: Object.getOwnPropertyNames(
            TimeHelper.prototype,
          ).filter(
            (prop) =>
              typeof TimeHelper.prototype[prop] === 'function' &&
              prop !== 'constructor',
          ),
        },
      },
      {
        type: TypeExecutionRule.external,
        listExternalService: [
          {
            ServiceName: 'user',
            ListKey: Object.keys(new UserInfo()).filter(
              (key) => key !== 'constructor' && typeof key === 'string',
            ),
          },
          {
            ServiceName: 'unable',
            ListKey: Object.keys(unableData).filter(
              (key) => typeof key === 'string',
            ),
          },
        ],
      },
    ]);
  }

  @Post('add')
  async addLoaiBaoCao(
    @Body() LoaiBaoCao: LoaiBaoCao,
  ): Promise<DefaultResponse> {
    return this.LoaiBaoCaoService.create(LoaiBaoCao);
  }

  @Get('all')
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ): Promise<DefaultResponse> {
    return this.LoaiBaoCaoService.findAll(page, limit);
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
    return this.LoaiBaoCaoService.search(
      TenBaoCao,
      CapBaoCao,
      TrangThaiBaoCao,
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
  async findOne(@Param('id') id: string): Promise<DefaultResponse> {
    return this.LoaiBaoCaoService.findOne(id);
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
    return this.LoaiBaoCaoService.update(id, LoaiBaoCao);
  }

  @Delete('delete/:id')
  @ApiParam({
    name: 'id',
    required: true,
    type: String,
    description: 'Truyền vào id của bản ghi lưu trong mongodb',
  })
  async delete(@Param('id') id: string): Promise<DefaultResponse> {
    return this.LoaiBaoCaoService.delete(id);
  }
}
