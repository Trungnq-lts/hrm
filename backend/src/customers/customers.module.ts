import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CustomerController } from './customers.controller';
import { CustomerService } from './services/customers.service';
import { CustomerEntity } from '@/entities/customer.entity';
import { MarketEntity } from '@/entities/market.entity';
import { ProjectEntity } from '@/entities/project.entity';
@Module({
  imports: [TypeOrmModule.forFeature([CustomerEntity, MarketEntity, ProjectEntity])],
  controllers: [CustomerController],
  providers: [CustomerService],
})
export class CustomerModule { }
