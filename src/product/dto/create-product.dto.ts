import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Length, Min } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ description: '所属品类ID' })
  @IsNotEmpty({ message: '品类ID不能为空' })
  @IsNumber()
  categoryId: number;

  @ApiProperty({ description: '商品名称' })
  @IsNotEmpty({ message: '商品名称不能为空' })
  @IsString()
  @Length(1, 100)
  name: string;

  @ApiProperty({ description: '计量单位（箱/斤/吨）' })
  @IsNotEmpty({ message: '计量单位不能为空' })
  @IsString()
  @Length(1, 20)
  unit: string;

  @ApiPropertyOptional({ description: '单价', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;
}
