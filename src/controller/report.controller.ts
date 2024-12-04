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
  ApiQuery,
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
import { Quyen, QuyTrinh } from '../models/QuyTrinh.schema';
import { UserService } from '../services/external-api.service';
import { ParsePaginationPipe } from '../common/ParsingMiddleware/ParsePaginationPipe';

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
    private readonly userService: UserService,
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

    data['Status'] = data['QuyTrinh'].CacBuoc[0].IDBuoc;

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
  @Put('cap-nhat-bao-cao/:idbaocao/:id')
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
  //ParsePaginationPipe là để convert từ string thành number
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Number of items per page (default: 10)',
  })
  @Get('all/:reportCollectionName')
  async getAllData(
    @Param('reportCollectionName') reportCollectionName: string,
    @Query(new ParsePaginationPipe()) query: { page: number; limit: number },
  ): Promise<DefaultResponse> {
    return this.dynamicDataService.getAllData(
      reportCollectionName,
      query.page,
      query.limit,
    );
  }

  // Tìm kiếm theo trường thông tin gần đúng hoặc theo khoảng thời gian
  @Get('search/:reportCollectionName')
  async search(
    @Param('reportCollectionName') reportCollectionName: string,
    @Query('field') field: string | null,
    @Query('value') value: string | null,
    @Query('dateField') dateField: string | null,
    @Query('startDate') startDate: Date | null,
    @Query('endDate') endDate: Date | null,
    @Query(new ParsePaginationPipe()) query: { page: number; limit: number },
  ): Promise<DefaultResponse> {
    return this.dynamicDataService.search(
      reportCollectionName,
      field,
      value,
      dateField,
      startDate,
      endDate,
      query.page,
      query.limit,
    );
  }

  @ApiOperation({
    summary: 'Api xử lý quy trình của báo cáo, ví dụ: phê duyệt, từ chối',
    description:
      'Bước 1: Lấy báo cáo' +
      'Bước 2: Lấy ra quy trình của báo cáo và bước hiện tại(status)' +
      'Bước 3: Từ bước hiện tại tìm ra bước tiếp theo, ktr xem nextStep trong param có nằm trong đó ko' +
      'Bước 4: Kiểm tra xem user có quyền thực hiện bước tiếp theo ko',
  })
  @Put('push')
  async push(
    @Query('reportCollectionName') reportCollectionName: string,
    @Query('id') id: string,
    @Query('nextStep') nextStep: string,

    @Req() req: Request,
  ): Promise<DefaultResponse> {
    const baoCao = (await this.dynamicDataService.getDataBySystemId(
      reportCollectionName,
      id,
    )) as { Status: string; QuyTrinh: QuyTrinh };

    let currentStep = baoCao.Status;

    const process = baoCao.QuyTrinh.CacBuoc.find(
      (step) => step.IDBuoc === currentStep,
    ).DanhSachQuyen.find((item: Quyen) => item.IDBuocDich === nextStep);

    if (!process) {
      return DefaultResponse.failure(
        `Trong quy trình không có bước ${nextStep}`,
      );
    }

    const userInfo = await this.userService.getFullUserInfo(req);

    if (
      process.DanhSachQuyenNguoiDung.some((item) =>
        userInfo.permissions.includes(item),
      )
    ) {
      baoCao.Status = nextStep;
      await this.dynamicDataService.updateData(
        reportCollectionName,
        id,
        baoCao,
      );
      return DefaultResponse.success('Xử lý báo cáo thành công');
    } else {
      return DefaultResponse.failure('Bạn không có quyền thực hiện bước này');
    }
  }
}
