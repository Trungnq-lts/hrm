import { DeviceEntity } from '@/entities/device.entity';
import { DeviceNotificationFirebaseEntity } from '@/entities/deviceNotificationFirebase.entity';
import { NotificationEntity } from '@/entities/notification.entity';
import { NotificationFirebaseEntity } from '@/entities/notificationFirebase.entity';
import { UserEntity } from '@/entities/user.entity';
import { NotificationGateway } from '@/notification/notification.gateway';
import { NotificationService } from '@/notification/services/notification.service';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationFirebaseController } from './firebase.controller';
import { NotificationFirebaseService } from './services/firebase.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      DeviceEntity,
      NotificationFirebaseEntity,
      DeviceNotificationFirebaseEntity,
      NotificationEntity
    ]),
  ],
  controllers: [NotificationFirebaseController],
  providers: [NotificationFirebaseService,NotificationService,NotificationGateway],
  exports: [NotificationFirebaseService],
})
export class FirebaseModule { }
