import { AllocationEntity } from '@/entities/allocation.entity';
import { CustomerEntity } from '@/entities/customer.entity';
import { DeviceEntity } from '@/entities/device.entity';
import { DeviceNotificationFirebaseEntity } from '@/entities/deviceNotificationFirebase.entity';
import { NotificationEntity } from '@/entities/notification.entity';
import { NotificationFirebaseEntity } from '@/entities/notificationFirebase.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { RoleEntity } from '@/entities/role.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { UserEntity } from '@/entities/user.entity';
import { FirebaseModule } from '@/firebase/firebase.module';
import { NotificationFirebaseService } from '@/firebase/services/firebase.service';
import { NotificationGateway } from '@/notification/notification.gateway';
import { NotificationModule } from '@/notification/notification.module';
import { NotificationService } from '@/notification/services/notification.service';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeProjectController } from './meProject.controller';
import { ProjectController } from './projects.controller';
import { ProjectService } from './services/projects.service';
import { UserProjectService } from './services/userProject.service';
import { DepartmentEntity } from '@/entities/department.entity';
import { CompanyEntity } from '@/entities/company.entity';
import { ProjectHistoryEntity } from '@/entities/project-history.entity';
import { VersionPlanEntity } from '@/entities/versionPlan.entity';
import { AllocationPlanEntity } from '@/entities/allcationsPlan.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      RoleEntity,
      ProjectEntity,
      UserProjectEntity,
      AllocationEntity,
      CustomerEntity,
      DepartmentEntity,
      NotificationEntity,
      DeviceEntity,
      NotificationFirebaseEntity,
      DeviceNotificationFirebaseEntity,
      CompanyEntity,
      ProjectHistoryEntity,
      VersionPlanEntity,
      AllocationPlanEntity
    ]),
    NotificationModule,
    FirebaseModule
  ],
  controllers: [ProjectController, MeProjectController],
  providers: [ProjectService, UserProjectService, NotificationService, NotificationGateway,NotificationFirebaseService],
})
export class ProjectModule { }
