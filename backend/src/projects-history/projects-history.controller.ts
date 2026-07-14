
import { Crud, CrudController, ParsedBody, Override } from '@nestjsx/crud';
import { ProjectHistoryService } from './services/projects-history.service';
import { ProjectHistoryEntity } from '@/entities/project-history.entity';
import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { RolePerms } from '@/common/constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@/common/decorator/auth.decorator';
import { RolesGuard } from '@/common/decorator/roles.guard';
import { CUseRoles } from '@/common/decorator/user.role';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CreateProjectHistoryDto } from './dto';

@ApiTags('Projects-history')
@Controller('projects-history')
@ApiBearerAuth()
@Crud({
  model: {
    type: ProjectHistoryEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_PROJECTS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_PROJECTS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_PROJECT)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.UPDATE_PROJECT)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_PROJECT)],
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
        field: 'code',
        order: 'ASC'
      }
    ],
    join: {
      customer: {
        allow: ['name', 'company', 'code'],
        eager: true,
      },
      userProjects: {
        eager: true,
      },
      department: {
        allow: ['code'],
        eager: true,
      },
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateProjectHistoryDto,
  },
})
export class ProjectHistoryController {
  constructor(public readonly service: ProjectHistoryService) { }

  get base(): CrudController<ProjectHistoryEntity> {
    return this;
  }

  @Get('/list-history')
  @UseGuards(TokenGuard, RolesGuard)
  async getHistoryByProjectId(@CurrentUser() user: UserIdentity, @Query() projectId: string) {
    return await this.service.getHistoryByProjectId(projectId, user);
  }
}
