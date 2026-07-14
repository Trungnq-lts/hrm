import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RequestTicketEntity } from '@/entities/request-ticket.entity';
import { RequestTicketController } from './request-tickets.controller';
import { RequestTicketService } from './services/request-tickets.service';
import { UserEntity } from '@/entities/user.entity';
import { TicketEntity } from '@/entities/ticket.entity';
import { RequestTicketPivotEntity } from '@/entities/request-ticket-pivot.entity';
import { FilesService } from '@/files/services/files.service';
import { FileEntity } from '@/entities/file.entity';
import { DeviceEntity } from '@/entities/device.entity';
import { NotificationModule } from '@/notification/notification.module';
import { FirebaseModule } from '@/firebase/firebase.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RequestTicketEntity,
      UserEntity,
      TicketEntity,
      RequestTicketPivotEntity,
      FileEntity,
      DeviceEntity
    ]),
    NotificationModule,
    FirebaseModule
  ],
  controllers: [RequestTicketController],
  providers: [RequestTicketService,FilesService],
  exports: [RequestTicketService],
})
export class RequestTicketModule { }
