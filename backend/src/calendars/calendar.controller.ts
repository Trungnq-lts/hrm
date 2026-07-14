import { Body, Controller, Get, Param, Patch, Post, UploadedFile, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, } from '@nestjs/swagger';
import { CrudController, Override, Crud, } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { CandidateEntity } from '@/entities/candidate.entity';
import { CalendarEntity } from '@/entities/calendar.entity';
import { CreateCalendarDto } from './dto';
import { CalendarService } from './service/calendar.service';


@ApiTags('Calendar')
@Controller('calendar')
@ApiBearerAuth()
@Crud({
  model: {
    type: CalendarEntity,
  },
  routes: {
    only: ['createOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CANDIDATE)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CANDIDATE)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_CANDIDATE)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_CANDIDATE)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_CANDIDATE)],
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
    exclude: ['deletedAt'],
    sort: [
      {
        field: 'created_at',
        order: 'DESC',
      },
    ],
    alwaysPaginate: true,
  },
  dto: {
    create: CreateCalendarDto,
  },
})
export class CalendarController {
  constructor(public readonly service: CalendarService) { }
  get base(): CrudController<CandidateEntity> {
    return this;
  }

  @Override()
  @Post()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_CANDIDATE)
  async createCalendar(
    @CurrentUser() user: UserIdentity,
    @Body() payload: CreateCalendarDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.service.create(payload);
  }

  @Get()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ID_NAME_USERS)
  async calendars() {
    return await this.service.calendars();
  }

  @Patch(':id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_INTERVIEW)
  async updateCalendar(
    @Param('id') id: string,
    @Body() payload: CreateCalendarDto,
  ) {
    return await this.service.update(id, payload);
  }
}