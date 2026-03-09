import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Customer, CustomerStatus } from './entities/customer.entity';
import { ApplyCustomerDto } from './dto/apply-customer.dto';
import { QueryCustomerDto } from './dto/query-customer.dto';

@Injectable()
export class CustomerService {
  constructor(
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {}

  async wxLogin(code: string): Promise<{ openid: string; customerId: number }> {
    const appid = this.configService.get('wx_appid');
    const secret = this.configService.get('wx_secret');
    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appid}&secret=${secret}&js_code=${code}&grant_type=authorization_code`;

    const response = await firstValueFrom(this.httpService.get(url));
    const { openid, errcode, errmsg } = response.data;

    if (errcode) {
      throw new HttpException(
        `微信登录失败: ${errmsg}`,
        HttpStatus.BAD_REQUEST,
      );
    }

    let customer = await this.customerRepository.findOne({ where: { openid } });
    if (!customer) {
      customer = this.customerRepository.create({ openid });
      await this.customerRepository.save(customer);
    }

    return { openid, customerId: customer.id };
  }

  async apply(customerId: number, dto: ApplyCustomerDto) {
    const customer = await this.customerRepository.findOne({
      where: { id: customerId },
    });
    if (!customer) {
      throw new HttpException('客户不存在', HttpStatus.NOT_FOUND);
    }
    customer.name = dto.name;
    customer.phone = dto.phone;
    customer.address = dto.address;
    customer.status = CustomerStatus.PENDING;
    return this.customerRepository.save(customer);
  }

  async getMe(customerId: number) {
    const customer = await this.customerRepository.findOne({
      where: { id: customerId },
    });
    if (!customer) {
      throw new HttpException('客户不存在', HttpStatus.NOT_FOUND);
    }
    return customer;
  }

  async findAll(query: QueryCustomerDto) {
    const { status, name, page = 1, pageSize = 20 } = query;
    const qb = this.customerRepository.createQueryBuilder('customer');

    if (status) {
      qb.andWhere('customer.status = :status', { status });
    }
    if (name) {
      qb.andWhere('customer.name LIKE :name', { name: `%${name}%` });
    }

    const [list, total] = await qb
      .orderBy('customer.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list, total, page: Number(page), pageSize: Number(pageSize) };
  }

  async approve(id: number) {
    const customer = await this.customerRepository.findOne({ where: { id } });
    if (!customer) {
      throw new HttpException('客户不存在', HttpStatus.NOT_FOUND);
    }
    customer.status = CustomerStatus.APPROVED;
    return this.customerRepository.save(customer);
  }

  async reject(id: number) {
    const customer = await this.customerRepository.findOne({ where: { id } });
    if (!customer) {
      throw new HttpException('客户不存在', HttpStatus.NOT_FOUND);
    }
    customer.status = CustomerStatus.REJECTED;
    return this.customerRepository.save(customer);
  }
}
