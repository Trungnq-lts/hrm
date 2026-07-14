import { AllocationPlanEntity } from '@/entities/allcationsPlan.entity';
import { AllocationEntity } from '@/entities/allocation.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { UserEntity } from '@/entities/user.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AllocationPlanController } from './allocationPlans.controller';
import { AllocationPlanService } from './services/allocationPlans.service';
import { VersionPlanEntity } from '@/entities/versionPlan.entity';
import { AllocationService } from '@/allocations/services/allocations.service';
import { RequestEntity } from '@/entities/request.entity';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { UnAllocationEntity } from '@/entities/unallocation.entity';
import { ContractEntity } from '@/entities/contract.entity';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { ErrorEntity } from '@/entities/error.entity';
import { DepartmentEntity } from '@/entities/department.entity';
import { ReasonEntity } from '@/entities/reason.entity';
import { CustomerEntity } from '@/entities/customer.entity';
import { TimekeepingErrorEntity } from '@/entities/timekeeping-error.entity';
import { RanksEntity } from '@/entities/rank.entity';
import { BudgetPlanEntity } from '@/entities/budgetPlan.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AllocationEntity,
      UserProjectEntity,
      UserEntity,
      ProjectEntity,
      AllocationPlanEntity,
      VersionPlanEntity,
      RequestEntity,
      ConfigHolidayEntity,
      UnAllocationEntity,
      ContractEntity,
      ContractHistoryEntity,
      TimeKeepingEntity,
      ErrorEntity,
      DepartmentEntity,
      ReasonEntity,
      CustomerEntity,
      TimekeepingErrorEntity,
      RanksEntity,
      BudgetPlanEntity
    ]),
  ],
  controllers: [AllocationPlanController,],
  providers: [AllocationPlanService,AllocationService],
})
export class AllocationPlanModule {}