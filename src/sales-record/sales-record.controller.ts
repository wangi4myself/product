import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { SalesRecordService } from './sales-record.service';
import { QuerySalesRecordDto } from './dto/query-sales-record.dto';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('销售记录')
@Roles('admin')
@Controller('sales-record')
export class SalesRecordController {
  constructor(private readonly salesRecordService: SalesRecordService) {}

  @Get()
  @ApiOperation({ summary: '销售记录查询（管理员）' })
  findAll(@Query() query: QuerySalesRecordDto) {
    return this.salesRecordService.findAll(query);
  }
}
