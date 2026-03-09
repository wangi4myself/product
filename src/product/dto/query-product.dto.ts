import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';

export class QueryProductDto {
  @ApiPropertyOptional({ description: '品类ID' })
  @IsOptional()
  @IsNumber()
  categoryId?: number;
}
