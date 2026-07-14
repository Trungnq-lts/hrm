import { JWT_LIFETIME, JWT_SECRET } from '@Constant/jwt';
import { JwtStrategy } from '@/auth/jwt.strategy';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { DepartmentController } from './department.controller';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { UnAllocationEntity } from '@/entities/unallocation.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { ReasonTypeEntity } from '@/entities/reason-type.entity';
import { DepartmentEntity } from '@/entities/department.entity';
import { AllocationEntity } from '@/entities/allocation.entity';
import { ContractEntity } from '@/entities/contract.entity';
import { CustomerEntity } from '@/entities/customer.entity';
import { SessionEntity } from '@/entities/session.entity';
import { RequestEntity } from '@/entities/request.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { ReasonEntity } from '@/entities/reason.entity';
import { UserEntity } from '@/entities/user.entity';
import { RoleEntity } from '@/entities/role.entity';
import { FileEntity } from '@/entities/file.entity';
import { AllocationService } from '@/allocations/services/allocations.service';
import { SessionUserService } from '@/auth/services/session-user.service';
import { ContractService } from '@/contract/services/contracts.service';
import { RequestService } from '@/requests/services/requests.service';
import { ProjectService } from '@/projects/services/projects.service';
import { DepartmentService } from './services/departments.service';
import { ReasonService } from '@/reasons/services/reasons.service';
import { SessionService } from '@/auth/services/session.service';
import { FilesService } from '@/files/services/files.service';
import { UserService } from '@/users/services/users.service';
import { AuthService } from '@/auth/services/auth.service';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { CompanyEntity } from '@/entities/company.entity';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { ErrorEntity } from '@/entities/error.entity';
import { UserHistoryEntity } from '@/entities/user-history.entity';
import { NotificationModule } from '@/notification/notification.module';
import { EmailModule } from '@/email/email.module';
import { TimekeepingErrorEntity } from '@/entities/timekeeping-error.entity';
import { BackupOffDayEntity } from '@/entities/backup-off-day.entity';
import { DeviceEntity } from '@/entities/device.entity';
import { DeviceNotificationFirebaseEntity } from '@/entities/deviceNotificationFirebase.entity';
import { NotificationFirebaseEntity } from '@/entities/notificationFirebase.entity';
import { NotificationFirebaseService } from '@/firebase/services/firebase.service';
import { UserWorkingHourEntity } from '@/entities/user-working-hour.entity';
import { ProjectHistoryEntity } from '@/entities/project-history.entity';
import { VersionPlanEntity } from '@/entities/versionPlan.entity';

import { TeamEntity } from '@/entities/team.entity';
import { RanksEntity } from '@/entities/rank.entity';
import { AllocationPlanEntity } from '@/entities/allcationsPlan.entity';
import { BudgetPlanEntity } from '@/entities/budgetPlan.entity';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      DepartmentEntity,
      UserEntity,
      TeamEntity,
      RoleEntity,
      SessionEntity,
      RequestEntity,
      ProjectEntity,
      ProjectHistoryEntity,
      UserProjectEntity,
      AllocationEntity,
      CustomerEntity,
      ReasonEntity,
      ReasonTypeEntity,
      ConfigHolidayEntity,
      ContractEntity,
      FileEntity,
      UnAllocationEntity,
      ContractHistoryEntity,
      CompanyEntity,
      TimeKeepingEntity,
      ErrorEntity,
      UserHistoryEntity,
      TimekeepingErrorEntity,
      BackupOffDayEntity,
      DeviceEntity,
      DeviceNotificationFirebaseEntity,
      NotificationFirebaseEntity,
      UserWorkingHourEntity,
      VersionPlanEntity,
      RanksEntity,
      AllocationPlanEntity,
      BudgetPlanEntity
    ]),
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: `${JWT_LIFETIME}s` },
    }),
    NotificationModule,
    EmailModule,
  ],
  controllers: [DepartmentController],
  providers: [
    DepartmentService,
    UserService,
    AuthService,
    SessionUserService,
    RequestService,
    ProjectService,
    SessionService,
    ReasonService,
    JwtStrategy,
    AllocationService,
    ContractService,
    FilesService,
    NotificationFirebaseService
  ],
  exports: [DepartmentService],
})
export class DepartmentModule { }
