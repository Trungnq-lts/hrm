import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Crud, CrudController, Override } from '@nestjsx/crud';
import { RanksService } from './services/ranks.service';
import { CreateRankDto } from './dto/CreateRank.dto';
import { UpdateRankDto } from './dto/UpdateRankDto';
import { RanksEntity } from '@/entities/rank.entity';
import { TokenGuard } from '@/common/decorator/auth.decorator';
import { RolesGuard } from '@/common/decorator/roles.guard';
import { CUseRoles } from '@/common/decorator/user.role';
import { RolePerms } from '@/common/constant/role';

@ApiTags('Rank')
@Controller('rank')
@ApiBearerAuth()
@Crud({
  model: {
    type: RanksEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_RANKS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_RANKS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_RANK)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_RANK)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_RANK)],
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
    sort: [
      {
        field: 'rate',
        order: 'DESC',
      },
    ],
  },
  dto: {
    create: CreateRankDto,
    update: UpdateRankDto,
  },
})
export class RankController {
  constructor(public readonly service: RanksService) {}

  get base(): CrudController<RanksEntity> {
    return this;
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_RANK)
  @Post('create')
  async create(@Body() payload: CreateRankDto) {
    return await this.service.createRank(payload);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_RANK)
  @Patch('update/:id')
  async update(@Param() id: string, @Body() payload: UpdateRankDto) {
    return await this.service.updateRank(id, payload);
  }

  @Get('list')
  async listRank() {
    return await this.service.getAll();
  }
}
