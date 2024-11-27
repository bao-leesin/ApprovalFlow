import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongoClient } from 'mongodb';
import { DefaultResponse } from '../models/DefaultResponse';
import { IReportTime } from '../interfaces/Report';
import { TimeHelper } from 'src/common/helper';

@Injectable()
export class ReporstValidationService {
  private dbClient: MongoClient;
  static validateData: any;

  constructor(private configService: ConfigService) {}

  // Kết nối MongoDB
  async connectToDatabase() {
    const uri = this.configService.get<string>('MONGODB_URL');
    this.dbClient = new MongoClient(uri);
    await this.dbClient.connect();
    return this.dbClient.db();
  }

  // Lấy fieldDefinitions từ MongoDB dựa vào IDbaocao
  async getReportStructure(IDbaocao: string) {
    const db = await this.connectToDatabase();
    const collection = db.collection('report_structure');
    const document = await collection.findOne({ IDBaoCao: IDbaocao });
    return document;
  }

  async getCollectionName(IDbaocao: string) {
    const db = await this.connectToDatabase();
    const collection = db.collection('report_structure');
    const document = (await collection.findOne({ IDBaoCao: IDbaocao })) as any;
    if (document && document.LuuTru) {
      return document.LuuTru;
    } else {
      return '';
    }
  }

  // Hàm validate chính
  async validateData(
    IDbaocao: string,
    jsonData: any,
  ): Promise<DefaultResponse> {
    const reportStructure = await this.getReportStructure(IDbaocao);
    const fieldDefinitions = reportStructure.DinhNghiaTruong;
    const collectionName = reportStructure.LuuTru;

    if (!fieldDefinitions || !collectionName) {
      return DefaultResponse.error(
        'Không tìm thấy cấu trúc dữ liệu tương ứng',
        '',
      );
    }

    const validationErrors = [];
    fieldDefinitions.forEach((field) => {
      const { IDTruong, QuyLuat, Cap } = field;
      let value = null;

      // Nếu Cap = 1, lấy trực tiếp từ jsonData
      if (Cap === 1) {
        value = jsonData[IDTruong];
      }

      // Nếu Cap >= 2, cần tìm theo chuỗi parentId
      if (Cap >= 2) {
        value = this.getNestedValueFromParent(
          jsonData,
          fieldDefinitions,
          IDTruong,
        );
      }

      // Validate quy luật của trường
      const error = this.validateField(value, QuyLuat);
      if (error) {
        validationErrors.push(`${field.TenTruong}: ${error}`);
      }

      // Validate riêng trường hợp total
      if (QuyLuat.total) {
        let tong = 0;
        for (let truong of QuyLuat.total) {
          const nestedValue = this.getNestedValueFromParent(
            jsonData,
            fieldDefinitions,
            truong,
          );
          if (!isNaN(nestedValue)) {
            tong += Number(nestedValue);
          }
        }
        if (Number(value) !== tong) {
          validationErrors.push(
            `${field.TenTruong}: Tổng không khớp, giá trị tính được là ${tong}`,
          );
        }
      }
    });

    return validationErrors.length > 0
      ? DefaultResponse.failure('Cấu trúc dữ liệu chưa đạt', validationErrors)
      : DefaultResponse.success(collectionName);
  }

  // Hàm truy xuất giá trị từ JSON dựa vào fieldPath
  private getNestedValueFromParent(
    jsonData: any,
    fieldDefinitions: any,
    IDTruong: string,
  ) {
    let fieldPath = [];
    let currentField = fieldDefinitions.find((f) => f.IDTruong === IDTruong);

    // Duyệt ngược lại từ trường hiện tại đến cấp cha (nếu có)
    while (currentField) {
      fieldPath.unshift(currentField.IDTruong);
      const parentId = currentField.QuyLuat?.parentId;
      if (!parentId) break;
      currentField = fieldDefinitions.find((f) => f.IDTruong === parentId);
    }

    return this.getNestedValue(jsonData, fieldPath);
  }

  // Hàm lấy giá trị từ JSON theo đường dẫn
  private getNestedValue(jsonData: any, fieldPath: string[]) {
    let value = jsonData;
    for (let key of fieldPath) {
      if (value && value.hasOwnProperty(key)) {
        value = value[key];
      } else {
        return null;
      }
    }
    return value;
  }

  // Hàm validate trường
  private validateField(value: any, quyLuat: any): string | null {
    if (quyLuat.notNull && (value === null || value === undefined)) {
      return 'Trường này không được để trống.';
    }
    if (
      quyLuat.greaterThanOrEqual !== undefined &&
      value < quyLuat.greaterThanOrEqual
    ) {
      return `Giá trị trường phải lớn hơn hoặc bằng ${quyLuat.greaterThanOrEqual}.`;
    }
    if (
      quyLuat.maxLength !== undefined &&
      typeof value === 'string' &&
      value.length > quyLuat.maxLength
    ) {
      return `Giá trị trường không được vượt quá ${quyLuat.maxLength} ký tự.`;
    }
    if (quyLuat.option !== undefined && !quyLuat.option.includes(value)) {
      return `Giá trị không nằm trong danh sách cho phép.`;
    }
    if (
      quyLuat.range !== undefined &&
      (value < quyLuat.range.min || value > quyLuat.range.max)
    ) {
      return `Giá trị trường phải nằm trong khoảng ${quyLuat.range.min} đến ${quyLuat.range.max}.`;
    }
    return null;
  }

  // Hàm validate theo nghiệp vụ
  async validateTimeReport(baocao: IReportTime): Promise<boolean> {
    const now = new Date();
    return (
      baocao.Quy === new TimeHelper(now).getQuarter() &&
      baocao.Nam === now.getFullYear()
    );
  }
}
