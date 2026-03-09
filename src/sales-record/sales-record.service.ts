import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderItem } from '../order/entities/order-item.entity';
import { QuerySalesRecordDto } from './dto/query-sales-record.dto';

@Injectable()
export class SalesRecordService {
  constructor(
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
  ) {}

  async findAll(query: QuerySalesRecordDto) {
    const {
      customerName,
      startDate,
      endDate,
      productName,
      page = 1,
      pageSize = 20,
    } = query;

    const qb = this.orderItemRepository
      .createQueryBuilder('item')
      .leftJoin('item.order', 'order')
      .leftJoin('order.customer', 'customer')
      .select([
        'item.id AS id',
        'order.id AS orderId',
        'customer.name AS customerName',
        'DATE_FORMAT(order.createdAt, "%Y-%m-%d") AS orderDate',
        'item.productName AS productName',
        'item.quantity AS quantity',
        'item.unit AS unit',
        'item.unitPrice AS unitPrice',
        'item.subtotal AS subtotal',
      ]);

    if (customerName) {
      qb.andWhere('customer.name LIKE :customerName', {
        customerName: `%${customerName}%`,
      });
    }
    if (startDate) {
      qb.andWhere('order.createdAt >= :startDate', {
        startDate: `${startDate} 00:00:00`,
      });
    }
    if (endDate) {
      qb.andWhere('order.createdAt <= :endDate', {
        endDate: `${endDate} 23:59:59`,
      });
    }
    if (productName) {
      qb.andWhere('item.productName LIKE :productName', {
        productName: `%${productName}%`,
      });
    }

    const total = await qb.getCount();
    const list = await qb
      .orderBy('order.createdAt', 'DESC')
      .offset((page - 1) * pageSize)
      .limit(pageSize)
      .getRawMany();

    return { list, total, page: Number(page), pageSize: Number(pageSize) };
  }
}
