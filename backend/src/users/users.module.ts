import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SessionUserService } from '@/auth/services/session-user.service';
import { ContractService } from '@/contract/services/contracts.service';
import { EmailModule } from '@/email/email.module';
import { AllocationEntity } from '@/entities/allocation.entity';
import { BackupOffDayEntity } from '@/entities/backup-off-day.entity';
import { CompanyEntity } from '@/entities/company.entity';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { ContractEntity } from '@/entities/contract.entity';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { CustomerEntity } from '@/entities/customer.entity';
import { DepartmentEntity } from '@/entities/department.entity';
import { ErrorEntity } from '@/entities/error.entity';
import { FileEntity } from '@/entities/file.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { ReasonTypeEntity } from '@/entities/reason-type.entity';
import { ReasonEntity } from '@/entities/reason.entity';
import { RequestEntity } from '@/entities/request.entity';
import { RoleEntity } from '@/entities/role.entity';
import { SessionEntity } from '@/entities/session.entity';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { UnAllocationEntity } from '@/entities/unallocation.entity';
import { UserHistoryEntity } from '@/entities/user-history.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { UserEntity } from '@/entities/user.entity';
import { FilesService } from '@/files/services/files.service';
import { NotificationFirebaseService } from '@/firebase/services/firebase.service';
import { NotificationModule } from '@/notification/notification.module';
import { ProjectService } from '@/projects/services/projects.service';
import { ReasonService } from '@/reasons/services/reasons.service';
import { RequestService } from '@/requests/services/requests.service';
import { MeController } from './me.controller';
import { UserService } from './services/users.service';
import { UserController } from './users.controller';
import { FirebaseModule } from '@/firebase/firebase.module';
import { DeviceEntity } from '@/entities/device.entity';
import { DeviceNotificationFirebaseEntity } from '@/entities/deviceNotificationFirebase.entity';
import { NotificationFirebaseEntity } from '@/entities/notificationFirebase.entity';
import { UserWorkingHourEntity } from '@/entities/user-working-hour.entity';
import { ProjectHistoryEntity } from '@/entities/project-history.entity';
import { VersionPlanEntity } from '@/entities/versionPlan.entity';
import { TeamEntity } from '@/entities/team.entity';
import { AllocationPlanEntity } from '@/entities/allcationsPlan.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      DepartmentEntity,
      TeamEntity,
      RoleEntity,
      SessionEntity,
      RequestEntity,
      ReasonEntity,
      ReasonTypeEntity,
      ProjectEntity,
      ProjectHistoryEntity,
      UserProjectEntity,
      AllocationEntity,
      CustomerEntity,
      ConfigHolidayEntity,
      ContractEntity,
      FileEntity,
      ContractHistoryEntity,
      CompanyEntity,
      ErrorEntity,
      UnAllocationEntity,
      ErrorEntity,
      UserHistoryEntity,
      TimeKeepingEntity,
      BackupOffDayEntity,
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
  controllers: [UserController, MeController],
  providers: [
    UserService,  
    SessionUserService,
    RequestService,
    ReasonService,
    ProjectService,
    ContractService,
    FilesService,
    NotificationFirebaseService
  ],
  exports: [UserService],
})
export class UserModule { }
