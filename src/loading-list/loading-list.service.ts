import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { LoadingList } from './entities/loading-list.entity';
import { LoadingListOrder } from './entities/loading-list-order.entity';
import { Order } from '../order/entities/order.entity';
import { CreateLoadingListDto } from './dto/create-loading-list.dto';
import { MergePrintDto } from './dto/merge-print.dto';

@Injectable()
export class LoadingListService {
  constructor(
    @InjectRepository(LoadingList)
    private readonly loadingListRepository: Repository<LoadingList>,
    @InjectRepository(LoadingListOrder)
    private readonly loadingListOrderRepository: Repository<LoadingListOrder>,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  async create(dto: CreateLoadingListDto) {
    const orders = await this.orderRepository.find({
      where: { id: In(dto.orderIds) },
    });
    if (orders.length !== dto.orderIds.length) {
      throw new HttpException('部分订单不存在', HttpStatus.BAD_REQUEST);
    }

    const loadingList = new LoadingList();
    loadingList.name = dto.name;
    if (dto.remark !== undefined) loadingList.remark = dto.remark;
    loadingList.loadingListOrders = dto.orderIds.map((orderId) => {
      const llo = new LoadingListOrder();
      llo.orderId = orderId;
      return llo;
    });

    return this.loadingListRepository.save(loadingList);
  }

  async findAll() {
    return this.loadingListRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const ll = await this.loadingListRepository.findOne({
      where: { id },
      relations: [
        'loadingListOrders',
        'loadingListOrders.order',
        'loadingListOrders.order.customer',
        'loadingListOrders.order.items',
      ],
    });
    if (!ll) {
      throw new HttpException('装车单不存在', HttpStatus.NOT_FOUND);
    }
    return ll;
  }

  async remove(id: number) {
    const ll = await this.findOne(id);
    await this.loadingListOrderRepository.delete({ loadingListId: id });
    return this.loadingListRepository.remove(ll);
  }

  private formatPrintData(loadingList: LoadingList) {
    return {
      id: loadingList.id,
      name: loadingList.name,
      remark: loadingList.remark,
      createdAt: loadingList.createdAt,
      orders: loadingList.loadingListOrders.map((llo) => ({
        orderId: llo.order.id,
        customerName: llo.order.customer?.name,
        phone: llo.order.customer?.phone,
        address: llo.order.customer?.address,
        remark: llo.order.remark,
        items: llo.order.items.map((item) => ({
          productName: item.productName,
          unit: item.unit,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
        })),
        totalAmount: llo.order.totalAmount,
      })),
    };
  }

  async getPrintData(id: number) {
    const ll = await this.findOne(id);
    return this.formatPrintData(ll);
  }

  async mergePrint(dto: MergePrintDto) {
    const lists = await Promise.all(dto.ids.map((id) => this.findOne(id)));
    return lists.map((ll) => this.formatPrintData(ll));
  }
}
