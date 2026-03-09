import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsArray, IsNumber } from 'class-validator';

export class MergePrintDto {
  @ApiProperty({ description: '装车单ID数组', type: [Number] })
  @IsArray()
  @ArrayMinSize(1, { message: '至少选择一个装车单' })
  @IsNumber({}, { each: true })
  ids: number[];
}
