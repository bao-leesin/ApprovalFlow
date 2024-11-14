export class DefaultResponse {
  TrangThaiGui: number;
  MoTa: string;
  NoiDung: any;

  constructor(
    trangThaiGui: number = 0,
    moTa: string = 'Thực thi không thành công',
    noiDung: any = ''
  ) {
    this.TrangThaiGui = trangThaiGui;
    this.MoTa = moTa;
    this.NoiDung = noiDung;
  }

  static success(noiDung: any): DefaultResponse {
    return new DefaultResponse(1, 'Thực thi thành công', noiDung);
  }

  static failure(moTa: string, noiDung: any = ''): DefaultResponse {
    return new DefaultResponse(0, moTa, noiDung);
  }

  static error(moTa: string, noiDung: any = ''): DefaultResponse {
    return new DefaultResponse(-1, `Lỗi: ${moTa}`, noiDung);
  }
}
