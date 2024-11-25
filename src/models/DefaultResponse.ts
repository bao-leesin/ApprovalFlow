export enum ResponseStatus {
  Success = 1,
  Failure = 0,
  Error = -1
}
export class DefaultResponse {
  TrangThaiGui: number;
  MoTa: string;
  NoiDung: any;

  constructor(
    trangThaiGui: number = ResponseStatus.Failure,
    moTa: string = 'Thực thi không thành công',
    noiDung: any = ''
  ) {
    this.TrangThaiGui = trangThaiGui;
    this.MoTa = moTa;
    this.NoiDung = noiDung;
  }

  static success(noiDung: any): DefaultResponse {
    return new DefaultResponse(ResponseStatus.Success, 'Thực thi thành công', noiDung);
  }

  static failure(moTa: string, noiDung: any = ''): DefaultResponse {
    return new DefaultResponse(ResponseStatus.Failure, moTa, noiDung);
  }

  static error(moTa: string, noiDung: any = ''): DefaultResponse {
    return new DefaultResponse(ResponseStatus.Error, `Lỗi: ${moTa}`, noiDung);
  }
}
