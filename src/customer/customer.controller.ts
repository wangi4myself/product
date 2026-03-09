import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { CustomerService } from './customer.service';
import { WxLoginDto } from './dto/wx-login.dto';
import { ApplyCustomerDto } from './dto/apply-customer.dto';
import { QueryCustomerDto } from './dto/query-customer.dto';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/user.decorator';

@ApiTags('客户')
@Controller('customer')
export class CustomerController {
  @Inject(JwtService)
  private readonly jwtService: JwtService;

  @Inject(ConfigService)
  private readonly configService: ConfigService;

  constructor(private readonly customerService: CustomerService) {}

  @Public()
  @Post('wx-login')
  @ApiOperation({ summary: '微信小程序登录' })
  @ApiBody({ type: WxLoginDto })
  async wxLogin(@Body() dto: WxLoginDto) {
    const { openid, customerId } = await this.customerService.wxLogin(dto.code);
    const accessToken = this.jwtService.sign(
      { userId: customerId, openid, role: 'customer' },
      {
        expiresIn:
          this.configService.get('jwt_access_token_expires_time') || '30d',
      },
    );
    return { accessToken, customerId };
  }

  @Post('apply')
  @ApiOperation({ summary: '提交客户申请' })
  @ApiBody({ type: ApplyCustomerDto })
  async apply(@CurrentUser() user: any, @Body() dto: ApplyCustomerDto) {
    return this.customerService.apply(user.userId, dto);
  }

  @Get('me')
  @ApiOperation({ summary: '查看我的审核状态' })
  async getMe(@CurrentUser() user: any) {
    return this.customerService.getMe(user.userId);
  }

  @Roles('admin')
  @Get('list')
  @ApiOperation({ summary: '客户列表（管理员）' })
  async findAll(@Query() query: QueryCustomerDto) {
    return this.customerService.findAll(query);
  }

  @Roles('admin')
  @Patch(':id/approve')
  @ApiOperation({ summary: '审核通过（管理员）' })
  async approve(@Param('id', ParseIntPipe) id: number) {
    return this.customerService.approve(id);
  }

  @Roles('admin')
  @Patch(':id/reject')
  @ApiOperation({ summary: '审核拒绝（管理员）' })
  async reject(@Param('id', ParseIntPipe) id: number) {
    return this.customerService.reject(id);
  }
}
