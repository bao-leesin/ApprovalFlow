import { Injectable, OnModuleInit, Req, Scope } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { UserInfo } from '../models/UserInfo';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, map } from 'rxjs';
import * as fs from 'fs/promises';
import * as path from 'path';
import { Request } from 'express';

// userservice sẽ có vòng đời là singleton
// còn user-info sẽ gắn với jwt, do tính chất ít thay đổi của thông tin người dùng trong HTN

@Injectable({ scope: Scope.DEFAULT })
export class UserService implements OnModuleInit {
  private userInfoExternalApiUrl: Record<string, string>;
  private userInfoCache: Map<string, UserInfo> = new Map();

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit() {
    const configPath = this.configService.get<string>('USER-INFO_CONFIG_PATH');
    if (!configPath) {
      throw new Error('USER-INFO_CONFIG_PATH is not defined');
    }

    const authConfigString = await fs.readFile(
      path.resolve(configPath),
      'utf-8',
    );
    this.userInfoExternalApiUrl = JSON.parse(authConfigString);
  }

  private async makeApiRequest<T>(
    url: string,
    headers: Record<string, string>,
  ): Promise<T> {
    console.log(url);
    return firstValueFrom(
      this.httpService
        .get<T>(url, { headers })
        .pipe(map((response) => response.data)),
    );
  }

  private async setUserInfoFromExternalApi(jwt: string): Promise<void> {
    const headers = { Authorization: `Bearer ${jwt}` };
    const domainUrl = this.userInfoExternalApiUrl['DomainApi'];
    const userInfo = new UserInfo();

    // Fetch data from APIs
    const [userInfoRes, userPermissionsRes, siteRes] = await Promise.all([
      this.makeApiRequest<any>(
        `${domainUrl}${this.userInfoExternalApiUrl['UserInfo']}`,
        headers,
      ),
      this.makeApiRequest<any>(
        `${domainUrl}${this.userInfoExternalApiUrl['UserPermissions']}`,
        headers,
      ),
      this.makeApiRequest<any>(
        `${domainUrl}${this.userInfoExternalApiUrl['Site']}`,
        headers,
      ),
    ]);
    const [userInfoData, userPermissionsData, siteData] = [
      userInfoRes.Data,
      userPermissionsRes.Data,
      siteRes.Items,
    ];

    if (userInfoData) {
      userInfo.fullName = userInfoData.UserName || '';
      userInfo.userName = userInfoData.FullName || '';
    }

    const siteObject = siteData?.[0];
    if (siteObject) {
      userInfo.cityCode = siteObject.CityCode || '';
      userInfo.code = siteObject.Code || '';

      const sitemapRes = await this.makeApiRequest<any>(
        `${domainUrl}${this.userInfoExternalApiUrl['Sitemap']}${siteObject.Id}`,
        headers,
      );
      if (sitemapRes?.Items?.length) {
        const firstSite = sitemapRes.Items[0];
        userInfo.level = firstSite.Level || 0;
        userInfo.cityControls = sitemapRes.Items.map((x) => ({
          name: x.Name || '',
          cityCode: x.CityCode || '',
        }));
      }
    }

    if (userPermissionsData?.length) {
      userInfo.permissions = userPermissionsData.map((item) => ({
        name: item,
      }));
    }

    this.userInfoCache.set(jwt, userInfo);
  }

  async getFullUserInfo(@Req() request: Request): Promise<UserInfo> {
    const jwt = request.headers.authorization?.split(' ')[1];
    if (!jwt) {
      throw new Error('JWT token is missing');
    }

    // If jwt is not in the cache, fetch it from the external API
    if (!this.userInfoCache.has(jwt)) {
      await this.setUserInfoFromExternalApi(jwt);
    }

    return this.userInfoCache.get(jwt);
  }
}
