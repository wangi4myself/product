import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class WxLoginDto {
  @ApiProperty({ description: '微信授权code' })
  @IsNotEmpty({ message: 'code不能为空' })
  @IsString()
  code: string;
}
