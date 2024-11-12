export class DefaultResponse {
  TrangThaiGui: number;
  MoTa: string;
  NoiDung: string;

  constructor(
    trangThaiGui: number = 0,
    moTa: string = 'Thực thi không thành công',
    noiDung: string = ''
  ) {
    this.TrangThaiGui = trangThaiGui;
    this.MoTa = moTa;
    this.NoiDung = noiDung;
  }

  static success(noiDung: any): DefaultResponse {
    return new DefaultResponse(1, 'Thực thi thành công', noiDung);
  }

  static failure(moTa: string, noiDung: string = ''): DefaultResponse {
    return new DefaultResponse(0, moTa, noiDung);
  }

  static error(moTa: string, noiDung: string = ''): DefaultResponse {
    return new DefaultResponse(-1, `Lỗi: ${moTa}`, noiDung);
  }
}
