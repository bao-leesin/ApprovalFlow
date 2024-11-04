export class DefaultResponse {
    TrangThaiGui: number;
    MoTa: string;
    NoiDung: string;
  
    constructor(trangThaiGui: number = 0, moTa: string = 'Thực thi không thành công', noiDung: string = '') {
      this.TrangThaiGui = trangThaiGui;
      this.MoTa = moTa;
      this.NoiDung = noiDung;
    }
  }
  