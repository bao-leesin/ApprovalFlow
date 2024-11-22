// System import
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
//Khai báo controller và service
import { LoaiBaoCaoController } from './app.controller';
import { DynamicDataController } from './dynamic-data.controller';
import { LoaiBaoCaoService } from './services/loaibaocao.service';
import { DynamicDataService } from './services/dynamic-data.service';
import { ReporstValidationService } from './services/validation.service';
//Danh sách schema
import { LoaiBaoCao, LoaiBaoCaoSchema } from './models/LoaiBaoCao.schema';
import { Log, LogSchema } from './models/Log.schema';
import { LogService } from './services/log.service';
import { GlobalExceptionFilter } from './common/GlobalExceptionHandler';
import { UserService } from './services/external-api/external-api.service';
import { DonViHanhChinhService } from './services/don-vi-hanh-chinh/don-vi-hanh-chinh.service';
export const schemas = [
  { name: LoaiBaoCao.name, schema: LoaiBaoCaoSchema },
  { name: Log.name, schema: LogSchema },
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
  controllers: [LoaiBaoCaoController, DynamicDataController],
  providers: [
    LoaiBaoCaoService,
    DynamicDataService,
    ReporstValidationService,
    LogService,
    UserService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    DonViHanhChinhService,
  ],
})
export class AppModule {}
