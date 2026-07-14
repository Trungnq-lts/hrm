import { AllocationEntity } from '@/entities/allocation.entity';
import { NewsEntity } from '@/entities/news.entity';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { Controller, Param, UseGuards } from '@nestjs/common';
import { Body, Get, Query } from '@nestjs/common/decorators';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Crud, CrudController, Override } from '@nestjsx/crud';
import { CreateUpdateNewsDto } from './dto';
import { NewsService } from './services/news.service';

@ApiTags('News')
@Controller('news')
@ApiBearerAuth()
@Crud({
  model: {
    type: AllocationEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_NEWS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_NEWS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_NEWS)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_NEWS)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_NEWS)],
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
    create: CreateUpdateNewsDto,
    update: CreateUpdateNewsDto,
  },

})
export class NewsController {
  constructor(public readonly service: NewsService) { }

  get base(): CrudController<NewsEntity> {
    return this;
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_NEWS)
  async getMany(@Query() params) {
    return await this.service.getListNews(params);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_NEWS)
  async createOne(@Body() payload: CreateUpdateNewsDto, @CurrentUser() user: UserIdentity) {
    return await this.service.createNews(payload, user);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_NEWS)
  async updateOne(@Body() payload: CreateUpdateNewsDto, @CurrentUser() user: UserIdentity, @Param() id: string) {
    return await this.service.updateNews(id, payload, user);
  }

  @Get('/manager')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_NEWS, RolePerms.CREATE_UPDATE_NEWS)
  async getManyOfManager(@Query() params) {
    return await this.service.getListNews(params, true);
  }
}
