import { ContractHistoryEntity } from "@/entities/contractHistory.entity";
import { UserEntity } from "@/entities/user.entity";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ContractHistoryController } from "./typeEmployee.controller";
import { ContractHistoryService } from "./services/typeEmployee.service";
import { ContractEntity } from "@/entities/contract.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ContractHistoryEntity,
      UserEntity,
      ContractEntity
    ]),
  ],
  controllers: [ContractHistoryController],
  providers: [ContractHistoryService,],
  exports: [ContractHistoryService],
})
export class ContractHistoryModule { }
