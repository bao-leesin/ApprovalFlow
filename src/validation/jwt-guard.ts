import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
const { verifyToken } = require('./token.functions');
import * as fs from 'fs';
import * as path from 'path';
@Injectable()
export class ExternalJwtGuard implements CanActivate {
  authConfig: object;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    // Đọc config của authen từ đường dẫn trong env
    const configPath = this.configService.get<string>(
      'AUTHENTICATION_CONFIG_PATH',
    );
    const authConfigString = fs.readFileSync(path.resolve(configPath), 'utf-8');
    this.authConfig = JSON.parse(authConfigString);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('Authorization header is missing');
    }

    if (this.authConfig['AuthenticationOption'] === 'AuthenticationService') {
      // 1. Verify token from another service
      const response = await firstValueFrom(
        this.httpService.post(
          this.authConfig['TokenValidationURl'],
          {},
          {
            headers: { Authorization: authHeader },
          },
        ),
      );
      // Check response status { status === 1 }
      if (response.data.status === 1) {
        return true;
      } else {
        throw new UnauthorizedException('Token is not valid');
      }
    } else if (this.authConfig['AuthenticationOption'] === 'Local') {
      // 2. Verify token locally
      const result = verifyToken(authHeader, this.authConfig['SecretKey']);
      if (result.valid) {
        return true;
      } else {
        throw new UnauthorizedException(result.error);
      }
    }
  }
}
