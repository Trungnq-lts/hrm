import { Body, Controller, Get, Param, Patch, Post, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { CrudController, ParsedRequest, CrudRequest, ParsedBody, Override, Crud } from '@nestjsx/crud';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { RolePerms } from '@Constant/role';
import { ProjectEntity } from '@/entities/project.entity';
import { ProjectService } from './services/projects.service';
import { CreateProjectDto, GetMyProjectDTO, UpdateProjectAddMemberDto, UpdateProjectDto } from './dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserProjectService } from './services/userProject.service';

@ApiTags('Project')
@Controller('projects')
@ApiBearerAuth()
@Crud({
  model: {
    type: ProjectEntity,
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
    create: CreateProjectDto,
    update: UpdateProjectDto,
  },
})
export class ProjectController {
  constructor(public readonly service: ProjectService, public readonly userProjectService: UserProjectService) { }

  get base(): CrudController<ProjectEntity> {
    return this;
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_PROJECT)
  async createOne(
    @CurrentUser() user: UserIdentity,
    @ParsedRequest() req: CrudRequest,
    @ParsedBody() payload: CreateProjectDto,
  ) {
    return await this.service.create(payload, user);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.UPDATE_PROJECT)
  async updateOne(
    @Param('id') id: string,
    @CurrentUser() user: UserIdentity,
    @Body() payload: UpdateProjectDto,
  ): Promise<any> {
    return await this.service.update(id, payload, user);
  }

  @Patch(':id/add-member')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.ADD_ALLOCATE_MEMBER_IN_PROJECT)
  async addMember(
    @Param('id') id: string,
    @Body() payload: UpdateProjectAddMemberDto,
    @CurrentUser() user: UserIdentity,
  ) {
    return await this.service.addMemberToProject(id, payload, user);
  }

  @Get(':id/list-member')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.VIEW_MEMBERS_IN_PROJECT)
  async getMemberInProject(@Param('id') id: string, @Query('date') date?: string) {
    return await this.service.getMemberInProject(id, date);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.DELETE_PROJECT)
  async deleteOne(@Param('id') id: string, @ParsedRequest() req: CrudRequest) {
    return await this.service.delete(id);
  }

  @Post('/excel')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'file excel',
        },
      },
      required: ['file'],
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_PROJECT)
  async uploadFile(
    @CurrentUser() projectEntity: ProjectEntity,
    @UploadedFile() file: Express.Multer.File,
  ) {
    const success = await this.service.startUploadFile(projectEntity, file);
    return {
      success: success,
    };
  }

  @Get('/my-projects')
  @UseGuards(TokenGuard)
  async getProjectsByUser(@CurrentUser() user: UserIdentity, @Query() params: GetMyProjectDTO) {
    return await this.service.getProjectsByUser(user, params);
  }

  @Get('/list-in-timeRange')
  @UseGuards(TokenGuard, RolesGuard)
  async getProjectInTimeRange(@Query('time') time: string) {
    return await this.service.getProjectInTimeRange(time);
  }

  @Post('/user-project/:id/change-status')
  @UseGuards(TokenGuard)
  async changeStatus(@Param('id') id: string, @Query('status') status?: string) {
    return await this.userProjectService.changeStatus(id, status)
  }
}
