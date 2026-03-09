import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateLoadingListDto {
  @ApiProperty({ description: '装车单名称' })
  @IsNotEmpty({ message: '装车单名称不能为空' })
  @IsString()
  name: string;

  @ApiProperty({ description: '订单ID数组', type: [Number] })
  @IsArray()
  @ArrayMinSize(1, { message: '至少选择一个订单' })
  @IsNumber({}, { each: true })
  orderIds: number[];

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}
