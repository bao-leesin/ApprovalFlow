import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ExternalJwtGuard } from '../validation/jwt-guard';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { DynamicDataService } from '../services/dynamic-data.service';
import { BaocaoDataService } from '../services/baocao-data.service';
import { ReporstValidationService } from '../services/validation.service';
import { LoaiBaoCaoService } from '../services/loaibaocao.service';
import { LogService } from '../services/log.service';
import { Request } from 'express';
import { DefaultResponse, ResponseStatus } from '../models/DefaultResponse';
import { IReportTime, IReportVersion } from '../interfaces/Report';
import { QuyTrinhService } from '../services/quytrinh.service';
import { QuyTrinh } from '../models/QuyTrinh.schema';

@UseGuards(ExternalJwtGuard)
@ApiBearerAuth()
@ApiTags('Các xử ly liên quan tới báo cáo')
@Controller('baocao/du-lieu-bao-cao')
export class ReportController {
  constructor(
    private readonly dynamicDataService: DynamicDataService,
    private readonly baocaoDataService: BaocaoDataService,
    private readonly reportValidationService: ReporstValidationService,
    private readonly loaiBaoCaoService: LoaiBaoCaoService,
    private readonly logService: LogService,
    private readonly quyTrinhService: QuyTrinhService,
  ) {}

  // Chèn dữ liệu mới vào collection chỉ định
  @Post(':idbaocao')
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

    data['QuyTrinh'] = await this.quyTrinhService.findByIDQuyTrinh(
      loaiBaoCao.IDQuyTrinh,
    );

    data['Status'] = data.QuyTrinh.CacBuoc[0].IDBuoc;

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
  @Put(':idbaocao/:id')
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
    @Req() req: Request,
  ): Promise<DefaultResponse> {
    const loaiBaoCao = await this.loaiBaoCaoService.getOneByFilter({
      IDBaoCao: idbaocao,
    });

    if (!loaiBaoCao) {
      throw new Error('Không tìm thấy loại báo cáo');
    }

    const baoCaoCu = (await this.dynamicDataService.getDataBySystemId(
      loaiBaoCao.LuuTru,
      id,
    )) as IReportVersion & IReportTime;

    const validatedTimeResult =
      await this.reportValidationService.validateTimeReport(baoCaoCu);

    if (!validatedTimeResult) {
      return DefaultResponse.failure(
        'Không thể cập nhật báo cáo đã qua thời gian',
      );
    }

    // Version sẽ tăng khi edit, tạm thời hardcode ở đây do add and edit dùng chung hàm fullFillData
    data['Version'] = baoCaoCu.Version + 1;

    await this.baocaoDataService.fullFillData(loaiBaoCao, data, req);

    const validatedResponse = await this.reportValidationService.validateData(
      idbaocao,
      data,
    );

    if (validatedResponse.TrangThaiGui !== ResponseStatus.Success) {
      return validatedResponse;
    }

    const updatedResponse = await this.dynamicDataService.updateData(
      loaiBaoCao.LuuTru,
      id,
      data,
    );

    if (updatedResponse.TrangThaiGui === ResponseStatus.Success) {
      await this.logService.logReportData(baoCaoCu);
    }

    return updatedResponse;
  }

  // Xóa dữ liệu theo _id trong collection chỉ định
  @Delete(':idbaocao/:id')
  async deleteData(
    @Param('idbaocao') idbaocao: string,
    @Param('id') id: string,
  ): Promise<DefaultResponse> {
    const loaiBaoCao = await this.loaiBaoCaoService.getOneByFilter({
      IDBaoCao: idbaocao,
    });

    if (!loaiBaoCao) {
      throw new Error('Không tìm thấy loại báo cáo');
    }

    const baoCaoCu = (await this.dynamicDataService.getDataBySystemId(
      loaiBaoCao.LuuTru,
      id,
    )) as IReportVersion & IReportTime;

    const validatedTimeResult =
      await this.reportValidationService.validateTimeReport(baoCaoCu);

    if (!validatedTimeResult) {
      return DefaultResponse.failure('Không thể xóa báo cáo đã qua thời gian');
    }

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
