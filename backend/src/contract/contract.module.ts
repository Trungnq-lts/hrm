import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContractController } from './contract.controller';
import { ContractService } from './services/contracts.service';
import { ContractEntity } from '@/entities/contract.entity';
import { UserEntity } from '@/entities/user.entity';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ContractEntity, UserEntity, ContractHistoryEntity]),
  ],
  controllers: [ContractController],
  providers: [ContractService,],
  exports: [ContractService],
})
export class ContractModule { }
