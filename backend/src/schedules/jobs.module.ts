import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { DepartmentEntity } from '@/entities/department.entity';
import { SessionEntity } from '@/entities/session.entity';
import { RequestEntity } from '@/entities/request.entity';
import { RoleEntity } from '@/entities/role.entity';
import { UserEntity } from '@/entities/user.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { AllocationEntity } from '@/entities/allocation.entity';
import { CustomerEntity } from '@/entities/customer.entity';
import { ReasonEntity } from '@/entities/reason.entity';
import { ReasonTypeEntity } from '@/entities/reason-type.entity';
import { SessionUserService } from '@/auth/services/session-user.service';
import { RequestService } from '@/requests/services/requests.service';
import { ProjectService } from '@/projects/services/projects.service';
import { JobsService } from './services/jobs.service';
import { UserService } from '@/users/services/users.service';
import { ReasonService } from '@/reasons/services/reasons.service';
import { ContractService } from '@/contract/services/contracts.service';
import { ContractEntity } from '@/entities/contract.entity';
import { FilesService } from '@/files/services/files.service';
import { FileEntity } from '@/entities/file.entity';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { CompanyEntity } from '@/entities/company.entity';
import { ErrorEntity } from '@/entities/error.entity';
import { UserHistoryEntity } from '@/entities/user-history.entity';
import { UnAllocationEntity } from '@/entities/unallocation.entity';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { NotificationModule } from '@/notification/notification.module';
import { BackupOffDayEntity } from '@/entities/backup-off-day.entity';
import { EmailModule } from '@/email/email.module';
import { TimekeepingErrorService } from '@/timekeeping-errors/services/timekeeping-errors.service';
import { TimekeepingErrorEntity } from '@/entities/timekeeping-error.entity';
import { NotificationFirebaseService } from '@/firebase/services/firebase.service';
import { FirebaseModule } from '@/firebase/firebase.module';
import { DeviceEntity } from '@/entities/device.entity';
import { DeviceNotificationFirebaseEntity } from '@/entities/deviceNotificationFirebase.entity';
import { NotificationFirebaseEntity } from '@/entities/notificationFirebase.entity';
import { UserWorkingHourEntity } from '@/entities/user-working-hour.entity';
import { VersionPlanEntity } from '@/entities/versionPlan.entity';
import { TeamEntity } from '@/entities/team.entity';
import { ProjectHistoryEntity } from '@/entities/project-history.entity';
import { AllocationPlanEntity } from '@/entities/allcationsPlan.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      RoleEntity,
      DepartmentEntity,
      TeamEntity,
      SessionEntity,
      RequestEntity,
      ConfigHolidayEntity,
      ProjectEntity,
      ProjectHistoryEntity,
      UserProjectEntity,
      AllocationEntity,
      CustomerEntity,
      ReasonEntity,
      ReasonTypeEntity,
      ContractEntity,
      FileEntity,
      ContractHistoryEntity,
      CompanyEntity,
      ErrorEntity,
      UserHistoryEntity,
      UnAllocationEntity,
      TimeKeepingEntity,
      BackupOffDayEntity,
      TimekeepingErrorEntity,
      DeviceEntity,
      DeviceNotificationFirebaseEntity,
      NotificationFirebaseEntity,
      UserWorkingHourEntity,
      VersionPlanEntity,
      AllocationPlanEntity
    ]),
    NotificationModule,
    EmailModule,
    FirebaseModule
  ],
  providers: [
    JobsService,
    UserService,
    SessionUserService,
    RequestService,
    ProjectService,
    ReasonService,
    ContractService,
    FilesService,
    ContractService,
    TimekeepingErrorService,
    NotificationFirebaseService,
  ],
  controllers: [],
  exports: [],
})
export class JobsModule { }
