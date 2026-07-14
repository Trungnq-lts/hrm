import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AllocationController } from './allocations.controller';
import { AllocationService } from './services/allocations.service';
import { AllocationEntity } from '@/entities/allocation.entity';
import { MeAllocationController } from './me-allocation.controller';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { UserEntity } from '@/entities/user.entity';
import { ProjectEntity } from '@/entities/project.entity';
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
      RequestEntity,
      ProjectEntity,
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
  controllers: [AllocationController, MeAllocationController],
  providers: [AllocationService],
})
export class AllocationModule {}
