import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TimekeepingErrorService } from './services/timekeeping-errors.service';
import { TimekeepingErrorController } from './timekeeping-errors.controller';
import { TimekeepingErrorEntity } from '@/entities/timekeeping-error.entity';
import { UserEntity } from '@/entities/user.entity';
import { RequestEntity } from '@/entities/request.entity';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { ErrorEntity } from '@/entities/error.entity';
import { AllocationEntity } from '@/entities/allocation.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { ReasonEntity } from '@/entities/reason.entity';
import { EmailModule } from '@/email/email.module';
import { NotificationModule } from '@/notification/notification.module';
import { DepartmentEntity } from '@/entities/department.entity';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { ContractEntity } from '@/entities/contract.entity';

@Module({
  imports: [TypeOrmModule.forFeature([
    TimekeepingErrorEntity,
    UserEntity,
    RequestEntity,
    ConfigHolidayEntity,
    TimeKeepingEntity,
    AllocationEntity,
    ErrorEntity,
    UserProjectEntity,
    ProjectEntity,
    ReasonEntity,
    DepartmentEntity,
    ContractHistoryEntity,
    ContractEntity
  ]),
  NotificationModule,
  EmailModule
],
  controllers: [TimekeepingErrorController],
  providers: [TimekeepingErrorService],
  exports: [TimekeepingErrorService],
})
export class TimekeepingErrorModule {}
