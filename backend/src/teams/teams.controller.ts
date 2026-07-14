import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, ParsedRequest, CrudRequest, Override, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { TeamServices } from './services/teams.services';
import { CreateTeamDto } from './dto';
import { TeamEntity } from '@/entities/team.entity';

@ApiTags('Teams')
@Controller('teams')
@ApiBearerAuth()
@Crud({
  model: {
    type: TeamEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_DEPARTMENTS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_DEPARTMENTS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_DEPARTMENT)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_DEPARTMENT)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_DEPARTMENT)],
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
        field: 'name',
        order: 'ASC'
      },
      {
        field: 'createdAt',
        order: 'ASC'
      },
    ],
    join: {},
    alwaysPaginate: true,
  },
  dto: {
    create: CreateTeamDto,
  },
})
export class TeamController {
  constructor(public readonly service: TeamServices) {}

  get base(): CrudController<TeamEntity> {
    return this;
  }

  @Post()
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_DEPARTMENT)
  async createTeam(@Body() team: CreateTeamDto){
    return await this.service.createTeam(team);
  }

  @Override()
  @UseGuards(TokenGuard,RolesGuard)
  @CUseRoles(RolePerms.GET_DEPARTMENTS)
  async getMany(@Query() param){
    return await this.service.getTeams(param)
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.DELETE_DEPARTMENT)
  async deleteOne(@Param('id') id: string,  @ParsedRequest() req: CrudRequest) {
    return await this.service.delete(id);
  }
}