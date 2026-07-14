import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LeaveController } from './leaves.controller';
import { OTController } from './ots.controller';
import { RequestController } from './requests.controller';
import { RequestService } from './services/requests.service';
import { RequestEntity } from '@/entities/request.entity';
import { RoleEntity } from '@/entities/role.entity';
import { UserEntity } from '@/entities/user.entity';
import { ReasonService } from '@/reasons/services/reasons.service';
import { ReasonEntity } from '@/entities/reason.entity';
import { ReasonTypeEntity } from '@/entities/reason-type.entity';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { FilesService } from '@/files/services/files.service';
import { FileEntity } from '@/entities/file.entity';
import { ContractEntity } from '@/entities/contract.entity';
import { MeRequestController } from './meRequests.controller';
import { AllocationEntity } from '@/entities/allocation.entity';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { NotificationModule } from '@/notification/notification.module';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { FirebaseModule } from '@/firebase/firebase.module';
import { DeviceEntity } from '@/entities/device.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      RoleEntity,
      RequestEntity,
      ReasonEntity,
      ReasonTypeEntity,
      ConfigHolidayEntity,
      ProjectEntity,
      FileEntity,
      ContractEntity,
      AllocationEntity,
      TimeKeepingEntity,
      ContractHistoryEntity,
      UserProjectEntity,
      DeviceEntity
    ]),
    NotificationModule,
    FirebaseModule
  ],
  controllers: [RequestController, LeaveController, OTController, MeRequestController],
  providers: [RequestService, ReasonService, FilesService],
  exports: [RequestService],
})
export class RequestModule { }
