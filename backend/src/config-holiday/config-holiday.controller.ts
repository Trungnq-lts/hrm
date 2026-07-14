import { Controller, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Override, Crud, ParsedBody } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { CreateConfigHolidayDto } from './dto/create-config-holiday.dto';
import { ConfigHolidayService } from './services/config-holiday.service';
import { UpdateConfigHolidayDto } from './dto/update-config-holiday.dto';

@ApiTags('Holidays')
@Controller('holidays')
@ApiBearerAuth()
@Crud({
  model: {
    type: ConfigHolidayEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.HOLIDAY_SETTING)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.HOLIDAY_SETTING)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.HOLIDAY_SETTING)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.HOLIDAY_SETTING)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.HOLIDAY_SETTING)],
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
        field: 'start_at',
        order: 'ASC',
      },
    ],
    join: {},
    alwaysPaginate: true,
  },
  dto: {
    create: CreateConfigHolidayDto,
    update: UpdateConfigHolidayDto,
  },
})
export class ConfigHolidayController {
  constructor(public readonly service: ConfigHolidayService) { }

  get base(): CrudController<ConfigHolidayEntity> {
    return this;
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.HOLIDAY_SETTING)
  async createOne(
    @ParsedBody() payload: CreateConfigHolidayDto,
    @CurrentUser() user: UserIdentity
  ) {
    return await this.service.create(user, payload);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.HOLIDAY_SETTING)
  async updateOne(
    @ParsedBody() payload: CreateConfigHolidayDto,
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string
  ) {
    return await this.service.update(id, user, payload);
  }
}
