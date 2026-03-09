import { Expose } from 'class-transformer';

export class UserInfo {
  @Expose()
  id: number;
  @Expose()
  username: string;
}

export class LoginUserVo extends UserInfo {
  @Expose()
  accessToken: string;
}
