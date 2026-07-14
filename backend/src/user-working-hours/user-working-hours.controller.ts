import { Body, Controller, Delete, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud, Override, ParsedBody, ParsedRequest, CrudRequest } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { CreateUserWorkingHourDto, UpdateUserWorkingHourDto } from './dto';
import { UserWorkingHourEntity } from '@/entities/user-working-hour.entity';
import { UserWorkingHourService } from './services/user-working-hours.service';

@ApiTags('User-working-hours')
@Controller('user-working-hours')
@ApiBearerAuth()
@Crud({
  model: {
    type: UserWorkingHourEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase','updateOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_USERS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_USERS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_USER)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_USER)],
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
        field: 'startAt',
        order: 'ASC'
      },
    ],
    join: {
      user:{
        allow:['username','fullname','id']
      }
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateUserWorkingHourDto,
    update: UpdateUserWorkingHourDto,
  },
})
export class UserWorkingHourController {
  constructor(public readonly service: UserWorkingHourService) { }

  get base(): CrudController<UserWorkingHourEntity> {
    return this;
  }

  @Post('create')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async createOne(@Body() payload: CreateUserWorkingHourDto) {
    return await this.service.create(payload);
  }

  @Post('update/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async updateOne(
    @ParsedRequest() req: CrudRequest,
    @Body() payload: UpdateUserWorkingHourDto,
    @Param('id') id: string,
    @CurrentUser() user: UserIdentity
  ) {
    return await this.service.update(id, payload);
  }

  @Delete('delete/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async deleteOne(
    @Param('id') id: string,
  ) {
    return await this.service.deleteUserWorkingHour(id);
  }
}
