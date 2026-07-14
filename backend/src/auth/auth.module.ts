import { TypeOrmModule } from '@nestjs/typeorm';
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { UnAllocationEntity } from '@/entities/unallocation.entity';
import { JWT_LIFETIME, JWT_SECRET } from '@Constant/jwt';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { AllocationEntity } from '@/entities/allocation.entity';
import { CustomerEntity } from '@/entities/customer.entity';
import { RequestEntity } from '@/entities/request.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { SessionEntity } from '@/entities/session.entity';
import { RoleEntity } from '@/entities/role.entity';
import { UserEntity } from '@/entities/user.entity';
import { JwtStrategy } from './jwt.strategy';
import { AllocationService } from '@/allocations/services/allocations.service';
import { ProjectService } from '@/projects/services/projects.service';
import { SessionService } from './services/session.service';
import { AuthService } from './services/auth.service';
import { TokenController } from './token.controller';
import { AuthController } from './auth.controller';
import { ContractService } from '@/contract/services/contracts.service';
import { ContractEntity } from '@/entities/contract.entity';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { ErrorEntity } from '@/entities/error.entity';
import { DepartmentEntity } from '@/entities/department.entity';
import { ReasonEntity } from '@/entities/reason.entity';
import { EmailModule } from '@/email/email.module';
import { TimekeepingErrorEntity } from '@/entities/timekeeping-error.entity';
import { NotificationService } from '@/notification/services/notification.service';
import { NotificationEntity } from '@/entities/notification.entity';
import { NotificationGateway } from '@/notification/notification.gateway';
import { NotificationFirebaseService } from '@/firebase/services/firebase.service';
import { FirebaseModule } from '@/firebase/firebase.module';
import { DeviceEntity } from '@/entities/device.entity';
import { DeviceNotificationFirebaseEntity } from '@/entities/deviceNotificationFirebase.entity';
import { NotificationFirebaseEntity } from '@/entities/notificationFirebase.entity';
import { CompanyEntity } from '@/entities/company.entity';
import { ProjectHistoryEntity } from '@/entities/project-history.entity';
import { VersionPlanEntity } from '@/entities/versionPlan.entity';
import { RanksEntity } from '@/entities/rank.entity';
import { AllocationPlanEntity } from '@/entities/allcationsPlan.entity';
import { BudgetPlanEntity } from '@/entities/budgetPlan.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      SessionEntity,
      ProjectEntity,
      ProjectHistoryEntity,
      RoleEntity,
      UserProjectEntity,
      AllocationEntity,
      CustomerEntity,
      RequestEntity,
      ConfigHolidayEntity,
      UnAllocationEntity,
      ContractEntity,
      ContractHistoryEntity,
      TimeKeepingEntity,
      ErrorEntity,
      DepartmentEntity,
      ReasonEntity,
      TimekeepingErrorEntity,
      NotificationEntity,
      DeviceEntity,
      DeviceNotificationFirebaseEntity,
      NotificationFirebaseEntity,
      CompanyEntity,
      VersionPlanEntity,
      RanksEntity,
      AllocationPlanEntity,
      BudgetPlanEntity
    ]),
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: `${JWT_LIFETIME}s` },
    }),
    EmailModule,
    FirebaseModule
  ],
  controllers: [AuthController, TokenController],
  providers: [
    AuthService,
    SessionService,
    ProjectService,
    JwtStrategy,
    AllocationService,
    ContractService,
    NotificationService,
    NotificationGateway,
    NotificationFirebaseService
  ],
  exports: [SessionService],
})
export class AuthModule { }
