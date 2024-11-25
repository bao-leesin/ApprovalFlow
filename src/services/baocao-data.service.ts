import { Injectable } from '@nestjs/common';
import { DonViHanhChinhService } from './don-vi-hanh-chinh.service';
import { LoaiBaoCaoService } from './loaibaocao.service';
import { TruongThongTin } from '../models/LoaiBaoCao.schema';
import {
  IExecutionDefaultDataRule,
  TypeExecutionRule,
} from 'src/interfaces/IExcutionDefaultDataRule';
import { timeHelper } from '../common/helper';

interface BaocaoData {
  MaDinhDanh: string;
  IdBaoCao: any;
  [key: string]: any;
}

@Injectable()
export class BaocaoDataService {
  constructor(
    private readonly donViHanhChinhService: DonViHanhChinhService,
    private readonly loaiBaoCaoService: LoaiBaoCaoService,
  ) {}

  async fullFillData(IDBaoCao: string, baocaoData: BaocaoData): Promise<void> {
    const loaiBaoCao = await this.loaiBaoCaoService.getOneByFilter({
      IDBaoCao,
    });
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
      );
    }
  }
      // Từng trường sẽ được kiểm tra và chia về 3 phương pháp lấy dữ liệu mặc định
      // 1. Lấy dữ liệu từ database, sẽ tìm tới collection chỉ định và lấy ra giá trị theo key chỉ định
      // 2. Lấy dữ liệu từ function, sẽ tìm tới object có chứa các function đã được quy định sẵn và thực thi function đó theo tên func
      // 3. Lấy dữ liệu từ external, khi cần call 1 service khác để lấy dữ liệu, hoặc cần xử lý side effect (ví dụ trường *trạng thái, phiên bản*)
  async executeDataRule(
    rule: IExecutionDefaultDataRule,
    filterParams?: Record<string, any>,
  ): Promise<any> {
    switch (rule.type) {
      case TypeExecutionRule.database:
        return await this.executeDatabaseRule(
          rule.root,
          rule.key,
          filterParams,
        );
      case TypeExecutionRule.function:
        return await this.executeFunctionRule(rule.root, rule.key);
      case TypeExecutionRule.external:
        break;
    }
  }

  async executeDatabaseRule(
    database: string,
    key: string,
    params?: Record<string, any>,
  ): Promise<any> {
    switch (database) {
      case 'danh_sach_don_vi_hanh_chinh':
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
      case Object.keys(timeHelper)[0]:
        return timeHelper[key](new Date());
    }
  }
}
