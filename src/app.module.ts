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
import { QuyTrinhService } from './services/quytrinh.service';
import {QuyTrinhController} from './quytrinh.controller';
//Danh sách schema
import { LoaiBaoCao, LoaiBaoCaoSchema } from './models/LoaiBaoCao.schema';
import { QuyTrinh, QuyTrinhSchema } from './models/QuyTrinh.schema';
import { Log, LogSchema } from './models/Log.schema';
import { LogService } from './services/log.service';
import { GlobalExceptionFilter } from './common/GlobalExceptionHandler';
export const schemas = [
  { name: LoaiBaoCao.name, schema: LoaiBaoCaoSchema },
  { name: QuyTrinh.name, schema: QuyTrinhSchema },
  { name: Log.name, schema: LogSchema }
];

@Module({
  imports: [
    HttpModule,
    ConfigModule.forRoot({
      isGlobal: true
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
  controllers: [LoaiBaoCaoController,QuyTrinhController,DynamicDataController],
  providers: [LoaiBaoCaoService,QuyTrinhService,DynamicDataService,ReporstValidationService, LogService,{
    provide: APP_FILTER,
    useClass: GlobalExceptionFilter,
  }],
})
export class AppModule {}
