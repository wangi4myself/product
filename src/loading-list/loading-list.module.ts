import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoadingListController } from './loading-list.controller';
import { LoadingListService } from './loading-list.service';
import { LoadingList } from './entities/loading-list.entity';
import { LoadingListOrder } from './entities/loading-list-order.entity';
import { Order } from '../order/entities/order.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LoadingList, LoadingListOrder, Order])],
  controllers: [LoadingListController],
  providers: [LoadingListService],
})
export class LoadingListModule {}
