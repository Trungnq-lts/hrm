
import { Controller, Delete, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, } from '@nestjs/swagger';
import { CrudController, Crud, CrudAuth } from '@nestjsx/crud';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { ProjectEntity } from '@/entities/project.entity';
import { NotificationService } from './services/notification.service';
import { NotificationEntity } from '@/entities/notification.entity';
import { NotificationGateway } from './notification.gateway';

@ApiTags('Notification')
@Controller('notifications')
@ApiBearerAuth()
@Crud({
  model: {
    type: ProjectEntity,
  },
  routes: {
    only: ['getManyBase',],
    getManyBase: {
      decorators: [UseGuards(TokenGuard)],
    },
  },
  params: {
    id: {
      field: 'id',
      type: 'number',
      primary: true,
    },
  },
  query: {
    exclude: ['deletedAt'],
    sort: [
      {
        field: 'createdAt',
        order: 'DESC'
      }
    ],
    join: {
      userProjects: {
        eager: true,
      },
    },
    alwaysPaginate: true,
  },
})
@CrudAuth({
  property: 'user',
  filter: (user: UserIdentity) => {
    return {
      userId: user.sub,
    };
  }
})
export class NotificationController {
  constructor(
    public readonly service: NotificationService,
    private notiGateway: NotificationGateway,
  ) { }

  get base(): CrudController<NotificationEntity> {
    return this;
  }

  @Get('count/unread')
  @UseGuards(TokenGuard)
  async countUnread(
    @CurrentUser() user: UserIdentity,
  ) {
    const count = await this.service.totalUnread(user.sub);
    return {
      count,
    };
  }

  @Get('readAll')
  @UseGuards(TokenGuard)
  async getNotifications(
    @CurrentUser() user: UserIdentity,
  ) {
    const count = await this.service.getNotifications(user);
    return {
      count,
    };
  }

  @Get('test/notification')
  async testNotificaton(
    @Query('id') id: string,
  ) {
    this.notiGateway.sendTo(id, 'test_noti', { msg: 'test', data: null });
  }



  @Delete()
  @UseGuards(TokenGuard)
  async readAll(
    @CurrentUser() user: UserIdentity,
  ) {
    await this.service.readAll(user.sub);
    return {
      success: true,
    };
  }
}
