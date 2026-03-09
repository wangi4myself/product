import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { LoadingListOrder } from './loading-list-order.entity';

@Entity('loading_lists')
export class LoadingList {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  name: string;

  @Column({ length: 500, nullable: true })
  remark: string;

  @OneToMany(() => LoadingListOrder, (llo) => llo.loadingList, { cascade: true })
  loadingListOrders: LoadingListOrder[];

  @CreateDateColumn()
  createdAt: Date;
}
