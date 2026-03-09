import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Product } from '../product/entities/product.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { QueryOrderDto } from './dto/query-order.dto';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async create(customerId: number, dto: CreateOrderDto) {
    const productIds = dto.items.map((i) => i.productId);
    const products = await this.productRepository.findByIds(productIds);
    const productMap = new Map(products.map((p) => [p.id, p]));

    let totalAmount = 0;
    const items: OrderItem[] = dto.items.map((itemDto) => {
      const product = productMap.get(itemDto.productId);
      if (!product) {
        throw new HttpException(
          `商品ID ${itemDto.productId} 不存在`,
          HttpStatus.BAD_REQUEST,
        );
      }
      const subtotal = Number(product.price) * itemDto.quantity;
      totalAmount += subtotal;
      const item = new OrderItem();
      item.productId = product.id;
      item.productName = product.name;
      item.unit = product.unit;
      item.quantity = itemDto.quantity;
      item.unitPrice = product.price;
      item.subtotal = subtotal;
      return item;
    });

    const order = new Order();
    order.customerId = customerId;
    order.items = items;
    order.totalAmount = totalAmount;
    if (dto.remark !== undefined) order.remark = dto.remark;

    return this.orderRepository.save(order);
  }

  async findAll(query: QueryOrderDto) {
    const { customerName, startDate, endDate, status, page = 1, pageSize = 20 } = query;
    const qb = this.orderRepository
      .createQueryBuilder('order')
      .leftJoinAndSelect('order.customer', 'customer')
      .leftJoinAndSelect('order.items', 'items');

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
    if (status) {
      qb.andWhere('order.status = :status', { status });
    }

    const [list, total] = await qb
      .orderBy('order.createdAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();

    return { list, total, page: Number(page), pageSize: Number(pageSize) };
  }

  async findOne(id: number) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['customer', 'items'],
    });
    if (!order) {
      throw new HttpException('订单不存在', HttpStatus.NOT_FOUND);
    }
    return order;
  }

  async update(id: number, dto: UpdateOrderDto) {
    const order = await this.findOne(id);

    if (dto.remark !== undefined) order.remark = dto.remark;
    if (dto.status !== undefined) order.status = dto.status;

    if (dto.items && dto.items.length > 0) {
      await this.orderItemRepository.delete({ orderId: id });

      const productIds = dto.items.map((i) => i.productId);
      const products = await this.productRepository.findByIds(productIds);
      const productMap = new Map(products.map((p) => [p.id, p]));

      let totalAmount = 0;
      const items: OrderItem[] = dto.items.map((itemDto) => {
        const product = productMap.get(itemDto.productId);
        if (!product) {
          throw new HttpException(
            `商品ID ${itemDto.productId} 不存在`,
            HttpStatus.BAD_REQUEST,
          );
        }
        const subtotal = Number(product.price) * itemDto.quantity;
        totalAmount += subtotal;
        const item = new OrderItem();
        item.orderId = id;
        item.productId = product.id;
        item.productName = product.name;
        item.unit = product.unit;
        item.quantity = itemDto.quantity;
        item.unitPrice = product.price;
        item.subtotal = subtotal;
        return item;
      });

      await this.orderItemRepository.save(items);
      order.totalAmount = totalAmount;
    }

    return this.orderRepository.save(order);
  }

  async remove(id: number) {
    const order = await this.findOne(id);
    await this.orderItemRepository.delete({ orderId: id });
    return this.orderRepository.remove(order);
  }

  async getPrintData(id: number) {
    const order = await this.findOne(id);
    return {
      orderId: order.id,
      customerName: order.customer?.name,
      phone: order.customer?.phone,
      address: order.customer?.address,
      createdAt: order.createdAt,
      remark: order.remark,
      items: order.items.map((item) => ({
        productName: item.productName,
        unit: item.unit,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      })),
      totalAmount: order.totalAmount,
    };
  }
}
