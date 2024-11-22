type CityControl = {
  cityCode: string;
  name: string;
};

type Permission = {
  id: number;
  description: string;
  name: string;
};

export class UserInfo {
  userName: string = '';
  fullName: string = '';
  level: number = 0;
  cityCode: string = '';
  code: string = '';
  cityControls: CityControl[] = [];
  permissions: Permission[] = [];
}
