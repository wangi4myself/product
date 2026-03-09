import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SalesRecordController } from './sales-record.controller';
import { SalesRecordService } from './sales-record.service';
import { OrderItem } from '../order/entities/order-item.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OrderItem])],
  controllers: [SalesRecordController],
  providers: [SalesRecordService],
})
export class SalesRecordModule {}
