import { Body, Controller, Get, Param, Post, UploadedFile, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Override, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { RoundResultService } from './services/roundResults.services';
import { CreateResultsDto } from './dto';
import { RoundResultEntity } from '@/entities/round-result.entity';

@ApiTags('round-results')
@Controller('round-results')
@ApiBearerAuth()
@Crud({
  model: {
    type: RoundResultEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_ID_NAME_USERS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_ID_NAME_USERS)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_ROUND_RESULT)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_ROUND_RESULT)],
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
    join: {
      project: {
        eager: true,
        allow: ['code', 'id'],
      },
      department: {
        eager: true,
        allow: ['code', 'id'],
      },
      user: {
        eager: true,
        allow: ['username', 'id'],
      },
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateResultsDto,
  },
})
export class RoundResultController {

  constructor(public readonly service: RoundResultService) { }

  get base(): CrudController<RoundResultEntity> {
    return this;
  }

  @Post()
  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_EVALUATE)
  async createCV(
    @CurrentUser() user: UserIdentity,
    @Body() payload: CreateResultsDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.service.create(payload, user);
  }

  @Get('/round-results/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ID_NAME_USERS)
  async getPmByMember(@Param('id') id: string) {
    return await this.service.detail(id);
  }
}
