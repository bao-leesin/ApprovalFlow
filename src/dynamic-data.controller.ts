import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DynamicDataService } from './services/dynamic-data.service';
import { DefaultResponse, ResponseStatus } from './models/DefaultResponse';
import { ExternalJwtGuard } from './validation/jwt-guard';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { BaocaoDataService } from './services/baocao-data.service';
import { ReporstValidationService } from './services/validation.service';
import { Request } from 'express';
import { LoaiBaoCaoService } from './services/loaibaocao.service';

@UseGuards(ExternalJwtGuard)
@ApiBearerAuth()
@ApiTags('Cập nhật báo cáo')
@Controller('baocao')
export class DynamicDataController {
  constructor(
    private readonly dynamicDataService: DynamicDataService,
    private readonly baocaoDataService: BaocaoDataService,
    private readonly reportValidationService: ReporstValidationService,
    private readonly loaiBaoCaoService: LoaiBaoCaoService,
  ) {}

  // Chèn dữ liệu mới vào collection chỉ định
  @Post('insert/:idbaocao')
  @ApiOperation({
    summary:
      'Dữ liệu của báo cáo được bổ sung, sau đó validate, cuối cùng insert dữ liệu',
    description: 'Nếu dữ liệu không hợp lệ, trả về thông báo lỗi validation',
  })
  @ApiParam({
    name: 'idbaocao',
    required: false,
    type: Number,
    description: 'Truyền vào ID của loại báo cáo',
  })
  @ApiBody({ type: Object, description: 'dữ liệu nhập trên client' })
  async insertData(
    @Param('idbaocao') idbaocao: string,
    @Body() data: any,
    @Req() req: Request,
  ): Promise<DefaultResponse> {
    // Version sẽ tăng khi edit, tạm thời hardcode ở đây do add and edit dùng chung hàm fullFillData
    data['Version'] = 1;

    const loaiBaoCao = await this.loaiBaoCaoService.getOneByFilter({
      IDBaoCao: idbaocao,
    });

    await this.baocaoDataService.fullFillData(loaiBaoCao, data, req);

    const validatedResponse = await this.reportValidationService.validateData(
      idbaocao,
      data,
    );

    return validatedResponse.TrangThaiGui !== ResponseStatus.Success
      ? validatedResponse
      : await this.dynamicDataService.insertData(loaiBaoCao.LuuTru, data);
  }

  // Cập nhật dữ liệu theo _id trong collection chỉ định
  @Post('update/:idbaocao/:id')
  @ApiParam({
    name: 'idbaocao',
    required: false,
    type: Number,
    description: 'Truyền vào ID của loại báo cáo',
  })
  @ApiParam({
    name: 'id',
    required: false,
    type: Number,
    description: 'Truyền vào id của phần tử báo cáo cần cập nhật',
  })
  @ApiBody({ type: Object, description: 'Dữ liệu báo cáo cần nhật' })
  async updateData(
    @Param('idbaocao') idbaocao: string,
    @Param('id') id: string,
    @Body() data: any,
  ): Promise<DefaultResponse> {
    return this.dynamicDataService.updateData(idbaocao, id, data);
  }

  // Xóa dữ liệu theo _id trong collection chỉ định
  @Delete('delete/:idbaocao/:id')
  async deleteData(
    @Param('idbaocao') idbaocao: string,
    @Param('id') id: string,
  ): Promise<DefaultResponse> {
    return this.dynamicDataService.deleteData(idbaocao, id);
  }

  // Lấy tất cả dữ liệu theo phân trang
  @Get('all/:idbaocao')
  async getAllData(
    @Param('idbaocao') idbaocao: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<DefaultResponse> {
    return this.dynamicDataService.getAllData(idbaocao, page, limit);
  }

  // Tìm kiếm theo trường thông tin gần đúng hoặc theo khoảng thời gian
  @Get('search/:idbaocao')
  async search(
    @Param('idbaocao') idbaocao: string,
    @Query('field') field: string | null,
    @Query('value') value: string | null,
    @Query('dateField') dateField: string | null,
    @Query('startDate') startDate: Date | null,
    @Query('endDate') endDate: Date | null,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<DefaultResponse> {
    return this.dynamicDataService.search(
      idbaocao,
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
