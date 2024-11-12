import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
const {verifyToken} = require('./token.services');

@Injectable()
export class ExternalJwtGuard implements CanActivate {
  constructor(private readonly httpService: HttpService,private readonly configService: ConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('Authorization header is missing');
    }
    try {
      //1. Verify token từ service khác
      // // Gửi request tới service khác để kiểm tra token
      // const response = await firstValueFrom(
      //   this.httpService.post(
      //       this.configService.get<string>('VALIDATION_TOKEN_URL'),        
      //       {}, //Body rỗng
      //     {
      //       headers: { Authorization: authHeader },
      //     },
      //   ),
      // );
      // //Kiểm tra trạng thái trả về { status === 1 }
      // if (response.data.status === 1) {
      //   return true;
      // } else {
      //   throw new UnauthorizedException('Token is not valid');
      // }

      //2. Verify token từ service cơ sở
      const result = verifyToken(authHeader);
      if (result.valid) {
        return true;
      } else {
        throw new UnauthorizedException(result.error);        
      }
    } catch (error) {
      throw new UnauthorizedException('Error while validating token');     
      
    }
  }
}
