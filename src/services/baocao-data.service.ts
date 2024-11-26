import { Injectable } from '@nestjs/common';
import { DonViHanhChinhService } from './don-vi-hanh-chinh.service';
import { LoaiBaoCaoService } from './loaibaocao.service';
import { LoaiBaoCao, TruongThongTin } from '../models/LoaiBaoCao.schema';
import {
  IExecutionDefaultDataRule,
  TypeExecutionRule,
} from 'src/interfaces/IExcutionDefaultDataRule';
import { timeHelper } from '../common/helper';
import { Request } from 'express';
import { UserService } from './external-api.service';
import { DonViHanhChinhSchema } from '../models/DonViHanhChinh.schema';

interface BaocaoData {
  MaDinhDanh: string;
  IdBaoCao: any;
  [key: string]: any;
}

const unableData: Record<string, any> = {
  status: 0,
};

@Injectable()
export class BaocaoDataService {
  constructor(
    private readonly donViHanhChinhService: DonViHanhChinhService,
    private readonly loaiBaoCaoService: LoaiBaoCaoService,
    private readonly userService: UserService,
  ) {}

  async fullFillData(
    loaiBaoCao: LoaiBaoCao,
    baocaoData: BaocaoData,
    req: Request,
  ): Promise<void> {
    if (!loaiBaoCao) {
      throw new Error('Không tìm thấy loại báo cáo');
    }
    // Lấy ra các trường có quy luật thông tin mặc định
    const listDefaultDataFields: TruongThongTin[] =
      loaiBaoCao.DinhNghiaTruong.filter(
        (field) => field.QuyLuat.defaultDataRule,
      );

    // Lọc qua từng trường thông tin và thực thi quy luật

    for (const field of listDefaultDataFields) {
      baocaoData[field.IDTruong] = await this.executeDataRule(
        field.QuyLuat.defaultDataRule,
        { MaDinhDanh: baocaoData.MaDinhDanh },
        req,
      );
    }
  }
  // Từng trường sẽ được kiểm tra và chia về 3 phương pháp lấy dữ liệu mặc định
  // 1. Lấy dữ liệu từ database, sẽ tìm tới collection chỉ định và lấy ra giá trị theo key chỉ định
  // 2. Lấy dữ liệu từ function, sẽ tìm tới object có chứa các function đã được quy định sẵn và thực thi function đó theo tên func
  // 3. Lấy dữ liệu từ external, khi cần call 1 service khác để lấy dữ liệu (userinfo), hoặc cần xử lý side effect (trạng thái, phiên bản)
  async executeDataRule(
    rule: IExecutionDefaultDataRule,
    filterParams?: Record<string, any>,
    req?: Request,
  ): Promise<any> {
    switch (rule.type) {
      case TypeExecutionRule.database:
        return await this.executeDatabaseRule(
          rule.root,
          rule.key,
          filterParams,
        );
      case TypeExecutionRule.function:
        return await this.executeFunctionRule(
          rule.root,
          rule.key,
          filterParams,
        );
      case TypeExecutionRule.external:
        return await this.executeExternalRule(rule.root, rule.key, req);
    }
  }

  async executeDatabaseRule(
    database: string,
    key: string,
    params?: Record<string, any>,
  ): Promise<any> {
    switch (database) {
      case DonViHanhChinhSchema.get('collection'):
        const donViHanhChinhs =
          await this.donViHanhChinhService.getByFilter(params);
        if (donViHanhChinhs.length === 0) {
          throw new Error('Không tìm thấy đơn vị hành chính');
        } else if (donViHanhChinhs.length > 1) {
          throw new Error('Tìm thấy nhiều đơn vị hành chính');
        } else {
          const donViHanhChinh = donViHanhChinhs[0];
          return donViHanhChinh[key];
        }
    }
  }

  async executeFunctionRule(
    functionPrototype: string,
    key: string,
    params?: Record<string, any>,
  ): Promise<any> {
    switch (functionPrototype) {
      case 'timeHelper':
        return timeHelper[key](new Date());
    }
  }

  async executeExternalRule(
    service: string,
    key: string,
    req: Request,
  ): Promise<any> {
    switch (service) {
      case 'user':
        const user = await this.userService.getFullUserInfo(req);
        return user[key];
      case 'unable':
        // Dùng cho mấy thằng chưa có logic, điền tạm
        return unableData[key];
      default:
        return null;
    }
  }
}
