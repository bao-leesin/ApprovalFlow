// System import
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
//Khai báo controller và service

import { LoaiBaoCaoService } from './services/loaibaocao.service';
import { DynamicDataService } from './services/dynamic-data.service';
import { ReporstValidationService } from './services/validation.service';
import { QuyTrinhService } from './services/quytrinh.service';
import { ReportController } from './controller/report.controller';
import { LoaiBaoCaoController } from './controller/app.controller';
import { UserService } from './services/external-api.service';
import { DonViHanhChinhService } from './services/don-vi-hanh-chinh.service';
import { BaocaoDataService } from './services/baocao-data.service';
import { GlobalExceptionFilter } from './common/GlobalExceptionHandler';
import { LogService } from './services/log.service';
//Danh sách schema
import { LoaiBaoCao, LoaiBaoCaoSchema } from './models/LoaiBaoCao.schema';
import { QuyTrinh, QuyTrinhSchema } from './models/QuyTrinh.schema';
import {
  ExceptionLog,
  ExceptionLogSchema,
  ReportDataLog,
  ReportDataLogSchema,
} from './models/Log.schema';
import {
  DonViHanhChinh,
  DonViHanhChinhSchema,
} from './models/DonViHanhChinh.schema';
import { QuyTrinhController } from './controller/quytrinh.controller';
import { DynamicDataController } from './controller/dynamic-data.controller';
import { RuleController } from './controller/rule.controller';

export const schemas = [
  { name: LoaiBaoCao.name, schema: LoaiBaoCaoSchema },
  { name: QuyTrinh.name, schema: QuyTrinhSchema },
  { name: DonViHanhChinh.name, schema: DonViHanhChinhSchema },
  { name: ExceptionLog.name, schema: ExceptionLogSchema },
  { name: ReportDataLog.name, schema: ReportDataLogSchema },
];

@Module({
  imports: [
    HttpModule,
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    //Cấu hình cho các service restfulAPI
    MongooseModule.forRootAsync({
      useFactory: async (configService: ConfigService) => {
        return {
          uri: configService.get<string>('MONGODB_URL'), // Lấy đường dẫn MongoDB từ biến môi trường
        };
      },
      inject: [ConfigService], // Inject ConfigService vào factory
    }),
    MongooseModule.forFeature(schemas), //Danh sách toàn bộ schema của các DV
  ],

  controllers: [
    LoaiBaoCaoController,
    QuyTrinhController,
    DynamicDataController,
    ReportController,
    RuleController,
  ],
  providers: [
    LoaiBaoCaoService,
    QuyTrinhService,
    BaocaoDataService,
    DynamicDataService,
    ReporstValidationService,
    DonViHanhChinhService,
    UserService,
    LogService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
