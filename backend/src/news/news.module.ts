import { DeviceEntity } from '@/entities/device.entity';
import { DeviceNotificationFirebaseEntity } from '@/entities/deviceNotificationFirebase.entity';
import { NewsEntity } from '@/entities/news.entity';
import { NotificationEntity } from '@/entities/notification.entity';
import { NotificationFirebaseEntity } from '@/entities/notificationFirebase.entity';
import { UserEntity } from '@/entities/user.entity';
import { FirebaseModule } from '@/firebase/firebase.module';
import { NotificationFirebaseService } from '@/firebase/services/firebase.service';
import { NotificationGateway } from '@/notification/notification.gateway';
import { NotificationService } from '@/notification/services/notification.service';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NewsController } from './news.controller';
import { NewsService } from './services/news.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([
      NewsEntity,
      UserEntity,
      DeviceEntity,
      NotificationFirebaseEntity,
      DeviceNotificationFirebaseEntity,
      NotificationEntity
    ]),
    FirebaseModule
  ],
  controllers: [NewsController],
  providers: [NewsService,NotificationFirebaseService,NotificationService,NotificationGateway],
  exports:[NewsService]
})
export class NewsModule { }
