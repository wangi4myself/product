import {
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Column,
} from 'typeorm';
import { LoadingList } from './loading-list.entity';
import { Order } from '../../order/entities/order.entity';

@Entity('loading_list_orders')
export class LoadingListOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  loadingListId: number;

  @ManyToOne(() => LoadingList, (ll) => ll.loadingListOrders)
  @JoinColumn({ name: 'loading_list_id' })
  loadingList: LoadingList;

  @Column()
  orderId: number;

  @ManyToOne(() => Order)
  @JoinColumn({ name: 'order_id' })
  order: Order;
}
