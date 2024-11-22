import { Injectable } from '@nestjs/common';
import { DonViHanhChinhService } from '../don-vi-hanh-chinh/don-vi-hanh-chinh.service';
import { LoaiBaoCaoService } from '../loaibaocao.service';

@Injectable()
export class BaocaoDataService {
  constructor(
    private readonly donViHanhChinhService: DonViHanhChinhService,
    private readonly loaiBaoCaoService: LoaiBaoCaoService,
  ) {}

  async fullfillData(baocaoData: object): Promise<void> {
    const donViHanhChinh = await this.donViHanhChinhService.getByFilter({
      MaDinhDanh: baocaoData.MaDinhDanh,
    });
    if (donViHanhChinh.length === 0) {
      throw new Error('Không tìm thấy đơn vị hành chính');
    } else if (donViHanhChinh.length > 1) {
      throw new Error('Tìm thấy nhiều đơn vị hành chính');
    }
    const loaiBaoCao = await this.loaiBaoCaoService.findOne(
      baocaoData.IdBaoCao,
    );
    if (!loaiBaoCao) {
      throw new Error('Không tìm thấy loại báo cáo');
    }
    const listFulfillField = loaiBaoCao.DinhNghiaTruong.filters(
      (field) => field.QuyLuat.default,
    );
  }
}
