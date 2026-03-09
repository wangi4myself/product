import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LoadingListService } from './loading-list.service';
import { CreateLoadingListDto } from './dto/create-loading-list.dto';
import { MergePrintDto } from './dto/merge-print.dto';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('装车单')
@Roles('admin')
@Controller('loading-list')
export class LoadingListController {
  constructor(private readonly loadingListService: LoadingListService) {}

  @Post()
  @ApiOperation({ summary: '创建装车单' })
  @ApiBody({ type: CreateLoadingListDto })
  create(@Body() dto: CreateLoadingListDto) {
    return this.loadingListService.create(dto);
  }

  @Get('list')
  @ApiOperation({ summary: '装车单列表' })
  findAll() {
    return this.loadingListService.findAll();
  }

  @Post('merge-print')
  @ApiOperation({ summary: '多张装车单合并打印数据' })
  @ApiBody({ type: MergePrintDto })
  mergePrint(@Body() dto: MergePrintDto) {
    return this.loadingListService.mergePrint(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: '装车单详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.loadingListService.findOne(id);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除装车单' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.loadingListService.remove(id);
  }

  @Get(':id/print')
  @ApiOperation({ summary: '单张装车单打印数据' })
  getPrintData(@Param('id', ParseIntPipe) id: number) {
    return this.loadingListService.getPrintData(id);
  }
}
