import firebaseMessaging from '@Config/firebase.config';
import { DEFAULT_TOPIC_NAME, NotificationStatus, NotificationType, SendStatus } from '@Constant/device';
import { NotificationType as NotiType } from '@Constant/notification';
import { ErrorMessages } from '@Constant/error';
import { UserIdentity } from '@Decorator/auth.decorator';
import { CBadRequestException } from '@Common/exception';
import { DeviceEntity } from '@/entities/device.entity';
import { DeviceNotificationFirebaseEntity } from '@/entities/deviceNotificationFirebase.entity';
import { NotificationFirebaseEntity } from '@/entities/notificationFirebase.entity';
import { UserEntity } from '@/entities/user.entity';
import { NotificationService } from '@/notification/services/notification.service';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { In, Like, Repository } from 'typeorm';
import { CreateDeviceDto } from '../dto/device.dto';
import { CreateNotificationDto } from '../dto/notification.dto';
import { GetNotificationParams } from '../res';

@Injectable()
export class NotificationFirebaseService extends TypeOrmCrudService<DeviceEntity> {
  constructor(
    @InjectRepository(DeviceEntity)
    private readonly deviceRepository: Repository<DeviceEntity>,

    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,

    @InjectRepository(NotificationFirebaseEntity)
    private readonly notificationFirebaseRepository: Repository<NotificationFirebaseEntity>,

    @InjectRepository(DeviceNotificationFirebaseEntity)
    private readonly deviceNotificationFirebaseRepository: Repository<DeviceNotificationFirebaseEntity>,

    private notificationService: NotificationService,
  ) {
    super(deviceRepository);
  }

  //subscribe default topic 
  async subscribeToAllTopicService(token: string, user: UserEntity) {
    try {
      const topicDepartment = user?.department?.id;
      const topicCompany = user?.department?.companyId;
      const topicAll = DEFAULT_TOPIC_NAME
      await this.subscribeToTopicService(token, topicDepartment);
      await this.subscribeToTopicService(token, topicCompany);
      await this.subscribeToTopicService(token, topicAll);
    } catch (error: any) {
      throw new CBadRequestException(ErrorMessages.INVALID_DEVICE_TOKEN);
    }
  };
  //unsubscribe default topic 
  async unsubscribeToAllTopicService(token: string, user: UserEntity) {
    try {
      const topicDepartment = user?.department?.id;
      const topicCompany = user?.department?.companyId;
      const topicAll = DEFAULT_TOPIC_NAME
      await this.unSubscribeToTopicService(token, topicDepartment);
      await this.unSubscribeToTopicService(token, topicCompany);
      await this.unSubscribeToTopicService(token, topicAll);
    } catch (error: any) {
      throw new CBadRequestException(ErrorMessages.INVALID_DEVICE_TOKEN);
    }
  };

  /**
   * @param payload data device
   * @param user user logging
   * @returns 
   * handle when user login system
   * if device had existed so change status to get notification
   * if new device create new device
   */
  async handleActiveDevice(payload: CreateDeviceDto, user: UserIdentity) {
    const { deviceToken } = payload
    const currentUser = await this.userRepository.findOne({ where: { id: user.sub }, relations: ['department'] });
    const existDevices = await this.deviceRepository.findOne({ where: { deviceToken, userId: user.sub } });
    //subscribe topic
    await this.subscribeToAllTopicService(payload.deviceToken, currentUser)
    if (!existDevices) {
      return await this.deviceRepository.save({ ...payload, userId: user.sub, isActive: true })
    } else {
      return await this.deviceRepository.update(existDevices.id, { isActive: true })
    }
  }

  /**
 * @param payload data device
 * @param user user logging
 * @returns 
 * handle when user logout system
 * if device had existed so change status to cannot get notification
 */
  async handleDeactivateDevice(deviceToken: string, user: UserIdentity) {
    const currentUser = await this.userRepository.findOne({ where: { id: user.sub }, relations: ['department'] });
    const existDevices = await this.deviceRepository.findOne({ where: { deviceToken, userId: user.sub } });

    if (!existDevices) {
      throw new CBadRequestException(ErrorMessages.INVALID_DEVICE_TOKEN)
    }
    await this.unsubscribeToAllTopicService(deviceToken, currentUser)
    return await this.deviceRepository.update(existDevices.id, { isActive: false })
  }

  //function register listen one topic from firebase
  async subscribeToTopicService(token: string, topic: string) {
    try {
      await firebaseMessaging.subscribeToTopic(token, topic);
    } catch (error: any) {
      throw new CBadRequestException(ErrorMessages.INVALID_DEVICE_TOKEN);
    }
  };

  //function cancel registration listen one topic from firebase
  async unSubscribeToTopicService(token: string, topic: string) {
    try {
      return await firebaseMessaging.unsubscribeFromTopic(token, topic);
    } catch (error: any) {
      throw new CBadRequestException(ErrorMessages.INVALID_DEVICE_TOKEN);
    }
  }

  async getListNotifications(params: GetNotificationParams) {
    const filter: any = {};
    const { currentPage, pageSize, type, status, subject } = params;

    if (subject) {
      filter.subject = Like(`%${subject}%`);
    }

    if (status) {
      filter.status = status;
    }

    if (type) {
      filter.type = type;
    }

    const skip = (currentPage - 1) * pageSize
    const [data, count] = await this.notificationFirebaseRepository.findAndCount({ where: filter, take: pageSize, skip: skip, order: { createdAt: 'DESC' } });
    return {
      total: count,
      data
    }
  }

  async getNotification(id: string) {
    return await this.notificationFirebaseRepository.findOne({ where: { id } });
  }

  /**
   * handle push notification to firebase and web  by tokens
   */
  async handleSendNotificationWithTokens(users: string[], title: string, body: string, notificationId: string) {
    const devices = await this.deviceRepository.find({ where: { userId: In(users), isActive: true } });
    const tokens = devices?.map(device => device.deviceToken);
    //send notification to app
    try {
      const res = await this.sendNotificationToTokensService(tokens, title, body);
      let index = 0;
      for (const device of devices) {
        const status = res?.responses?.[index]?.success ? SendStatus.success : SendStatus?.fail
        this.deviceNotificationFirebaseRepository.save({ deviceId: device.id, notificationFirebaseId: notificationId, status })
        index++;
      }
    } catch (error) {
      for (const device of devices) {
        this.deviceNotificationFirebaseRepository.save({ deviceId: device.id, notificationFirebaseId: notificationId, status: SendStatus.fail })
      }
    }

    //send notification to web
    for (const user of users) {
      await this.notificationService.sendNotification(user, NotiType.NOTIFICATION, title, body, {});
    }

  }

  /**
   * handle push notification to firebase and web  by topic
   */
  async handleSendNotificationWithTopic(topic: string, title: string, body: string, type: string) {
    //send notification to app
    try {
      const res = await this.sendNotificationToTopic(topic, title, body);

      //send notification to web
      const filter: any = {}
      if (type === NotificationType.company) {
        filter.companyId = topic;
      } else if (type === NotificationType.department) {
        filter.id = topic;
      }
      const users = await this.userRepository.find({ where: { isActive: true, department: filter }, relations: ['department'] });
      for (const user of users) {
        if (user.isActive) {
          await this.notificationService.sendNotification(user.id, NotiType.NOTIFICATION, title, body, {});
        }
      }
      return res;
    } catch (error) {
      console.log('-----error-----', error)
    }

  }
  async createNotification(payload: CreateNotificationDto) {
    try {
      let { users, linkToNews, message, status, subject, topicName, type, description } = payload
      if (type === NotificationType.customization && users.length) {
        topicName = JSON.stringify(users)
      }
      const res = await this.notificationFirebaseRepository.save({ linkToNews, message, status, subject, topicName, type, description })
      if (type === NotificationType.customization && status === NotificationStatus.sended) {
        this.handleSendNotificationWithTokens(users, subject, message, res.id)
      }
      else if (NotificationStatus.sended) {
        this.handleSendNotificationWithTopic(topicName, subject, message, type)
      }
      return res
    } catch (error) {
      console.log('-----error-----', error)
      throw new CBadRequestException(ErrorMessages.CANNOT_CREATE_NOTIFICATION)
    }
  }

  async updateNotification(id: string, payload: CreateNotificationDto) {
    try {
      let { users, linkToNews, message, status, subject, topicName, type, description } = payload
      if (type === NotificationType.customization && users.length) {
        topicName = JSON.stringify(users)
      }
      const res = await this.notificationFirebaseRepository.update(id, { linkToNews, message, status, subject, topicName, type, description })
      if (type === NotificationType.customization && status === NotificationStatus.sended) {
        this.handleSendNotificationWithTokens(users, subject, message, id)
      }
      else if (NotificationStatus.sended) {
        this.handleSendNotificationWithTopic(topicName, subject, message, type)
      }
      return res
    } catch (error) {
      throw new CBadRequestException(ErrorMessages.CANNOT_UPDATE_NOTIFICATION)
    }
  }
  /**
   * Notification from firebase
   */
  async sendNotificationToTokenService(token: string, title: string, body: string) {
    try {
      const message = {
        notification: {
          title,
          body,
        },
        token: token,
      };
      const response = await firebaseMessaging.send(message)
      return response
    } catch (error) {
      console.log('-----data-----', error)
      throw new CBadRequestException(ErrorMessages.INVALID_DEVICE_TOKEN)
    }
  }
  async sendNotificationToTokensService(tokens: string[], title: string, body: string) {
    try {
      const message = {
        notification: {
          title,
          body,
        },
        tokens: tokens,
      };
      const response = await firebaseMessaging.sendMulticast(message);
      return response;
    } catch (error) {
      throw new CBadRequestException(ErrorMessages.INVALID_DEVICE_TOKEN)
    }
  }

  async sendNotificationToTopic(topic: string, title: string, body: string) {
    const message = {
      notification: {
        title,
        body,
      },
      topic,
    };
    const response = await firebaseMessaging.send(message)
    return response
  }

  async deleteDevice(token: string, user: UserIdentity) {
    const device = await this.deviceRepository.findOne({ where: { deviceToken: token, userId: user.sub } });
    if (!device) {
      throw new CBadRequestException(ErrorMessages.NOT_FOUND_DEVICE)
    }
    return await this.deviceRepository.softDelete(device.id);
  }
}