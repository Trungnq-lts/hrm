import { RolePerms } from '@Constant/role';
import { CUseRoles } from '@Decorator/user.role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CrudAuth } from '@nestjsx/crud';
import { CreateDeviceDto } from './dto/device.dto';
import { CreateNotificationDto } from './dto/notification.dto';
import { DeleteDeviceParam, GetNotificationParams } from './res';
import { NotificationFirebaseService } from './services/firebase.service';
@ApiTags('Firebase')
@Controller('firebase')
@ApiBearerAuth()
@CrudAuth({
  property: 'user',
  filter: (user: UserIdentity) => {
    return {
      userId: user.sub,
    };
  }
})
export class NotificationFirebaseController {
  constructor(
    public readonly service: NotificationFirebaseService,
  ) { }

  @Post('/active-device')
  @UseGuards(TokenGuard)
  async activeDevice(@CurrentUser() user: UserIdentity, @Body() payload: CreateDeviceDto) {
    return await this.service.handleActiveDevice(payload, user)
  }

  @Post('/deactivate-device')
  @UseGuards(TokenGuard)
  async deactivateDevice(@CurrentUser() user: UserIdentity, @Body() payload: DeleteDeviceParam) {
    return await this.service.handleDeactivateDevice(payload?.deviceToken, user);
  }

  @Get('/notifications')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.GET_NOTIFICATION)
  async getListNotifications(@Query() params: GetNotificationParams) {
    return await this.service.getListNotifications(params)
  }

  @Get('/notifications/:id')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.GET_NOTIFICATION)
  async getNotification(@Param() id: string) {
    return await this.service.getNotification(id)
  }

  @Post('/notifications')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_NOTIFICATION)
  async createNotification(@Body() payload: CreateNotificationDto) {
    return this.service.createNotification(payload)
  }

  @Patch('/notifications/:id')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_NOTIFICATION)
  async updateNotification(@Param('id') id: string, @Body() payload: CreateNotificationDto) {
    return this.service.updateNotification(id, payload)
  }
}
