import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class ApplyCustomerDto {
  @ApiProperty({ description: '姓名' })
  @IsNotEmpty({ message: '姓名不能为空' })
  @IsString()
  @Length(1, 50)
  name: string;

  @ApiProperty({ description: '手机号' })
  @IsNotEmpty({ message: '手机号不能为空' })
  @IsString()
  @Length(1, 20)
  phone: string;

  @ApiProperty({ description: '地址' })
  @IsNotEmpty({ message: '地址不能为空' })
  @IsString()
  @Length(1, 200)
  address: string;
}
