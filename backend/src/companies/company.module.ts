import { ContractService } from "@/contract/services/contracts.service";
import { CompanyEntity } from "@/entities/company.entity";
import { ContractEntity } from "@/entities/contract.entity";
import { ContractHistoryEntity } from "@/entities/contractHistory.entity";
import { DepartmentEntity } from "@/entities/department.entity";
import { UserEntity } from "@/entities/user.entity";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CompanyController } from "./company.controller";
import { CompanyService } from "./services/company.service";

@Module({
  imports: [
    TypeOrmModule.forFeature([CompanyEntity, UserEntity, ContractEntity, ContractHistoryEntity, DepartmentEntity]),
  ],
  controllers: [CompanyController],
  providers: [CompanyService, ContractService],
  exports: [CompanyService],
})

export class CompanyModule { };
