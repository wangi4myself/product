import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Length } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ description: '品类名称' })
  @IsNotEmpty({ message: '品类名称不能为空' })
  @IsString()
  @Length(1, 50)
  name: string;

  @ApiPropertyOptional({ description: '排序（数字越小越靠前）', default: 0 })
  @IsOptional()
  @IsNumber()
  sort?: number;
}
