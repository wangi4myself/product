import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ExampleService } from './example.service';
import { QueryListDto } from './dto/query-list.dto';

@ApiTags('示例接口')
@ApiBearerAuth()
@Controller('example')
export class ExampleController {
  constructor(private readonly exampleService: ExampleService) {}

  @Get('list')
  @ApiOperation({ summary: '分页列表（需要 JWT 鉴权）' })
  getList(@Query() query: QueryListDto) {
    return this.exampleService.getList(query);
  }
}
