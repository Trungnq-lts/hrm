import { UserIdentity } from '@Decorator/auth.decorator';
import { NotificationEntity } from '@/entities/notification.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { Repository } from 'typeorm';
import { NotificationGateway } from '../notification.gateway';

@Injectable()
export class NotificationService extends TypeOrmCrudService<NotificationEntity> {
  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notiRepo: Repository<NotificationEntity>,
    private readonly notiGateway: NotificationGateway,
  ) {
    super(notiRepo);
  }

  async sendNotification(userId: string, type: string, title: string, body: string, data: any) {
    const noti = new NotificationEntity();
    noti.userId = userId;
    noti.title = title;
    noti.body = body;
    noti.type = type;
    if (data && ['object', 'array'].includes(typeof data)) {
      noti.data = JSON.stringify(data);
    }

    const isSent = await this.notiGateway.sendTo(userId, 'notification', noti);
    noti.isSent = isSent;
    await this.notiRepo.save(noti);
  }

  async totalUnread(userId: string): Promise<number> {
    return await this.repo.count({
      userId,
      isRead: false,
    });
  }

  async readAll(userId: string) {
    await this.repo.update({ userId }, { isRead: true, });
  }

  async sendNotificationTimeKeeping(userId: string, type: string, reason: string, body: string, data: any) {
    const noti: NotificationEntity = { userId, title: reason, body, type, };
    if (data && ['object', 'array'].includes(typeof data)) {
      noti.data = JSON.stringify(data);
    }
    const isSent = await this.notiGateway.sendTo(userId, 'notification', noti);
    noti.isSent = isSent;
    await this.notiRepo.save(noti);
  }
  
  async getNotifications(user: UserIdentity) { }
}
