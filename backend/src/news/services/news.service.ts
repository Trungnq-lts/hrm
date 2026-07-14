import { DEFAULT_TOPIC_NAME } from '@Constant/device';
import { ErrorMessages } from '@Constant/error';
import { NewStatus, TitleNotification } from '@Constant/news';
import { UserIdentity } from '@Decorator/auth.decorator';
import { CBadRequestException } from '@Common/exception';
import { NewsEntity } from '@/entities/news.entity';
import { UserEntity } from '@/entities/user.entity';
import { NotificationFirebaseService } from '@/firebase/services/firebase.service';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { endOfDay, startOfDay } from 'date-fns';
import { LessThanOrEqual, Like, MoreThanOrEqual, Repository } from 'typeorm';
import { CreateUpdateNewsDto } from '../dto';

@Injectable()
export class NewsService extends TypeOrmCrudService<NewsEntity> {
  getUserCurrent(req: any, user: UserIdentity) {
    throw new Error('Method not implemented.');
  }
  constructor(
    @InjectRepository(NewsEntity)
    private newsRepository: Repository<NewsEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    private notificationFirebaseService: NotificationFirebaseService,
  ) {
    super(newsRepository)
  }

  async getListNews(params: any, isManager?: boolean) {
    const { page, limit, startAt, endAt, title } = params;

    const filter: any = {}
    if (!isManager) {
      const currentDate = new Date()
      filter.status = NewStatus.PUBLISH;
      filter.displayStartDate = LessThanOrEqual(currentDate);
      filter.displayEndDate = MoreThanOrEqual(currentDate);
    }

    if (title) {
      filter.title = Like(`%${title}%`)
    }
    let listNews = await this.repo.find({ where: filter, order: { createdAt: 'DESC' } });
    if (startAt || endAt) {
      const startDate = startOfDay(new Date(startAt))
      const endDate = startOfDay(new Date(endAt))
      listNews = listNews.filter(news => news.createdAt?.getTime() >= startDate?.getTime() && news?.createdAt.getTime() <= endDate.getTime());
    }

    let data = listNews;
    if (page && limit) {
      const startItem = (page - 1) * limit;
      const endItem = startItem + limit > listNews.length ? listNews.length : startItem + limit;
      data = listNews.slice(startItem, endItem)
    }

    return {
      total: listNews.length,
      data,
      current: page,
    };
  }

  async _checkAccount(id: string) {
    const currentUser = await this.userRepository.findOne(id)
    if (!currentUser) {
      throw new CBadRequestException(ErrorMessages.INVALID_ACCOUNT);
    }
    return currentUser
  }

  async handleSendNotification(body: string) {
    this.notificationFirebaseService.sendNotificationToTopic(DEFAULT_TOPIC_NAME, TitleNotification, body)
  }
  
  async createNews(payload: CreateUpdateNewsDto, user: UserIdentity) {
    try {
      const currentUser = await this._checkAccount(user.sub)
      const { displayEndDate, displayStartDate } = payload

      if (payload.status === NewStatus.PUBLISH) {
        this.handleSendNotification(payload.title)
      }
      return await this.repo.save({
        ...payload,
        author: currentUser.username,
        displayStartDate: startOfDay(new Date(displayStartDate)),
        displayEndDate: endOfDay(new Date(displayEndDate))
      });
    } catch (error) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_NEWS);
    }
  }

  async updateNews(id: string, payload: CreateUpdateNewsDto, user: UserIdentity) {
    try {
      const currentUser = await this._checkAccount(user.sub);

      const news = await this.repo.findOne(id);
      if (!news) {
        throw new CBadRequestException(ErrorMessages.INVALID_NEWS);
      }
      const { displayEndDate, displayStartDate } = payload
      
      if (payload.status === NewStatus.PUBLISH) {
        this.handleSendNotification(payload.title)
      }
      return await this.repo.update(
        id,
        {
          ...payload,
          author: currentUser.username,
          displayStartDate: startOfDay(new Date(displayStartDate)),
          displayEndDate: endOfDay(new Date(displayEndDate))
        });
    } catch (error) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_UPDATE_NEWS);
    }
  }
}