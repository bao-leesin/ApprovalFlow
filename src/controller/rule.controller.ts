import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TypeExecutionRule } from '../interfaces/IExcutionDefaultDataRule';
import { DonViHanhChinhSchema } from '../models/DonViHanhChinh.schema';
import { TimeHelper } from '../common/helper';
import { UserInfo } from '../models/UserInfo';
import { unableData } from '../services/baocao-data.service';
import { DefaultResponse, ResponseStatus } from '../models/DefaultResponse';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { ExternalJwtGuard } from '../validation/jwt-guard';

@UseGuards(ExternalJwtGuard)
@ApiBearerAuth()
@ApiTags('Quản lý các quy tắc của hệ thống')
@Controller('baocao/quy-luat')
export class RuleController {
  constructor(private readonly configService: ConfigService) {}

  // Tạm thời để là all, sau này nếu có nhiều loại rule thì sửa lại
  @Get('all')
  async getAllDinhNghiaTruongRules() {
    // Đọc config của rule từ đường dẫn trong env
    const configPath = this.configService.get<string>(
      'DINH-NGHIA-TRUONG-RULE_CONFIG_PATH',
    );
    const ruleConfigString = fs.readFileSync(path.resolve(configPath), 'utf-8');
    const ruleConfig = JSON.parse(ruleConfigString);

    return new DefaultResponse(
      ResponseStatus.Success,
      'Lấy tất cả quy tắc thành công',
      ruleConfig,
    );
  }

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
}
