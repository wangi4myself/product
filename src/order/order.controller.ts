import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { QueryOrderDto } from './dto/query-order.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/user.decorator';

@ApiTags('销售订单')
@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @ApiOperation({ summary: '小程序下单' })
  @ApiBody({ type: CreateOrderDto })
  create(@CurrentUser() user: any, @Body() dto: CreateOrderDto) {
    return this.orderService.create(user.userId, dto);
  }

  @Roles('admin')
  @Get('list')
  @ApiOperation({ summary: '订单列表（管理员）' })
  findAll(@Query() query: QueryOrderDto) {
    return this.orderService.findAll(query);
  }

  @Roles('admin')
  @Get(':id')
  @ApiOperation({ summary: '订单详情（管理员）' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.findOne(id);
  }

  @Roles('admin')
  @Patch(':id')
  @ApiOperation({ summary: '修改订单（管理员）' })
  @ApiBody({ type: UpdateOrderDto })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateOrderDto) {
    return this.orderService.update(id, dto);
  }

  @Roles('admin')
  @Delete(':id')
  @ApiOperation({ summary: '删除订单（管理员）' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.remove(id);
  }

  @Roles('admin')
  @Get(':id/print')
  @ApiOperation({ summary: '订单打印数据（管理员）' })
  getPrintData(@Param('id', ParseIntPipe) id: number) {
    return this.orderService.getPrintData(id);
  }
}
