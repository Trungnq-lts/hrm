import { Body, Controller, Delete, Get, Param, Post, Query, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud, CrudAuth } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { TimekeepingErrorService } from './services/timekeeping-errors.service';
import { Response } from 'express';
import { TimekeepingErrorEntity } from '@/entities/timekeeping-error.entity';
import { checkUserRole } from '@Util/checkrole';
import { MultipleTimekeepingErrorDto } from './dto';
import { ListReasonLeaderConfirm } from '@Constant/timekeeping-error';

@ApiTags('Timekeeping-errors')
@Controller('timekeeping-errors')
@ApiBearerAuth()
@Crud({
  model: {
    type: TimekeepingErrorEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase'],
    getManyBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.GET_ALL_TIMEKEEPING_ERROR_OF_ME),
      ],
    },
    getOneBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.GET_ALL_TIMEKEEPING_ERROR_OF_ME),
      ],
    },
  },
  params: {
    id: {
      field: 'id',
      type: 'uuid',
      primary: true,
    },
    
  },
  query: {
    exclude: [],
    sort: [
      {
        field: 'updated_at',
        order: 'DESC',
      },
    ],
    alwaysPaginate: true,
  },
  dto: {},
})
@UseGuards(TokenGuard)
@CrudAuth({
  property: 'user',
  filter: (user: UserIdentity) => {
    const isLeader = checkUserRole(user, [RolePerms.GET_ALL_TIMEKEEPING_ERROR_UNDER_MY_MANAGEMENT]);
    if (checkUserRole(user, [RolePerms.GET_ALL_TIMEKEEPING_ERROR])) {
      return { };
    } else {
      return isLeader
        ? {
          $and: [
            { $or: [{ userId: user?.sub }, { $and: [{ managerId: user?.sub }, { 'reason': { $in: ListReasonLeaderConfirm } }] }] },
          ]
        }
        : { $and: [{ userId: user?.sub }] };
    }
  },
})
export class TimekeepingErrorController {
  constructor(public readonly service: TimekeepingErrorService) { }

  get base(): CrudController<TimekeepingErrorEntity> {
    return this;
  }

  @Post('update-error-in-month')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ALL_TIMEKEEPING_ERROR)
  async updateErrorInMonth(@Query('date') date: string) {
    return await this.service.updateErrorInMonth(date);
  }

  @Post('update-reason/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.UPDATE_REASON_TIMEKEEPING_ERROR_OF_ME)
  async updateReason(
    @Param('id') id: string,
    @CurrentUser() user: UserIdentity,
    @Body() payload: any
  ) {
    return await this.service.updateReason(id, payload, user);
  }

  @Post('update-manager/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.UPDATE_MANAGER_TIMEKEEPING_ERROR)
  async adminUpdateManager(
    @Param('id') id: string,
    @CurrentUser() user: UserIdentity,
    @Body() payload: any
  ) {
    return await this.service.adminUpdateManager(id, payload, user);
  }


  @Post('leader-confirm/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CONFIRM_TIMEKEEPING_ERROR_UNDER_MY_MANAGEMENT)
  async leaderConfirmErrorTimekeeping(
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string,
  ) {
    return await this.service.leaderConfirmErrorTimekeeping(id , user);
  }

  @Post('/leader-confirm-multiple')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CONFIRM_TIMEKEEPING_ERROR_UNDER_MY_MANAGEMENT)
  async leaderConfirmErrorTimekeepingMultiple(
    @CurrentUser() user: UserIdentity,
    @Body() payload: MultipleTimekeepingErrorDto
  ) {
    return await this.service.leaderConfirmErrorTimekeepingMultiple(user, payload);
  }

  @Post('leader-reject/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CONFIRM_TIMEKEEPING_ERROR_UNDER_MY_MANAGEMENT)
  async leaderRejectErrorTimekeeping(
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string,
    @Body() payload: any
  ) {
    return await this.service.leaderRejectErrorTimekeeping(id, user, payload);
  }

  @Get('download/excel')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.EXPORT_EXCEL_TIMEKEEPING_ERROR)
  async downloadExcel(@Res() res: Response, @Query('date') date?: string) {
    return await this.service.downloadExcel(res, date);
  }

  @Post('send-mail')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.EXPORT_EXCEL_TIMEKEEPING_ERROR)
  async sendMail(
    @CurrentUser() user: UserIdentity,
    @Body() payload: any
  ) {
    return await this.service.sendMailErrorTimekeeping(user, payload);
  }

  @Delete('delete/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.DELETE_TIMEKEEPING_ERROR)
  async deleteTimekeepingError(
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string,
  ) {
    return await this.service.deleteTimekeepingError(id, user);
  }

  @Get('list')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ALL_TIMEKEEPING_ERROR_OF_ME)
  async getListTimekeepingError( @CurrentUser() user: UserIdentity, @Query() params?: string) {
    return await this.service.getListTimekeepingError(user, params);
  }

  @Post('create-request')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.EXPORT_EXCEL_TIMEKEEPING_ERROR)
  async autoCreateRequest( @CurrentUser() user: UserIdentity, @Body() payload: any) {
    const currentDate = new Date(payload?.date);
    return await this.service.autoCreateRequest(currentDate);
  }

  @Post('set-date-close-timekeeping')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.EXPORT_EXCEL_TIMEKEEPING_ERROR)
  async setDateReportTimekeepingError( @CurrentUser() user: UserIdentity, @Body() payload: any) {
    return await this.service.setDateCloseTimekeepingError(payload);
  }

  @Get('get-date-close-timekeeping')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ALL_TIMEKEEPING_ERROR_OF_ME)
  async getDateCloseTimekeeping( @CurrentUser() user: UserIdentity) {
    return await this.service.getDateCloseTimekeeping();
  }

  @Post('/requests')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ALL_TIMEKEEPING_ERROR_OF_ME)
  async createRequestTimeKeeping(
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string,
    @Body() payload: any,
  ) {
    return await this.service.createErrorsTimekeeping(id, user ,payload );
  }

  @Post('/requests/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CONFIRM_TIMEKEEPING_ERROR_UNDER_MY_MANAGEMENT)
  async leaderConfirmRequestTimekeeping(
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string,
  ){
    return await this.service.leaderConfirmErrorTimekeeping(id, user);
  }
  @Post('/requests/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CONFIRM_TIMEKEEPING_ERROR_UNDER_MY_MANAGEMENT)
  async leaderRejectRequestsTimekeeping(
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string,
    @Body() payload: any,
  ){
    return await this.service.leaderRejectErrorTimekeeping(id, user,payload );
  }
}
