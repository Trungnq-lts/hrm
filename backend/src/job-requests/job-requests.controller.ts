import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Override, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { JobRequestEntity } from '@/entities/job-request.entity';
import { JobRequestService } from './services/jobRequest.service';
import { CreateJobRequestsDto, UpdateJobRequestsDto } from './dto';

@ApiTags('job-requests')
@Controller('job-requests')
@ApiBearerAuth()
@Crud({
  model: {
    type: JobRequestEntity,
  },
  routes: {
    only: ['getOneBase', 'updateOneBase', 'deleteOneBase'],
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_JOB_REQUESTS)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_JOB_REQUEST)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_JOB_REQUESTS)],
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
    create: CreateJobRequestsDto,
    update: UpdateJobRequestsDto,
  },
})
export class JobRequestController {
  constructor(public readonly service: JobRequestService) { }
  get base(): CrudController<JobRequestEntity> {
    return this;
  }

  @Get('/news')
  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_JOB_REQUESTS)
  async getManyNew(@Query() query: any) {
    return await this.service.jobRequestsNew(query);
  }

  @Get('/accepted')
  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_JOB_REQUESTS)
  async getManyAccepted(@Query() query: any) {
    return await this.service.jobRequestsAccepted(query);
  }

  @Get(':id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_JOB_REQUESTS)
  async getJobRequest(@Param('id') id: string) {
    return await this.service.getJobRequest(id);
  }

  @Post()
  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_JOB_REQUEST)
  async createCV(
    @Body() payload: CreateJobRequestsDto,
  ) {
    return await this.service.createJobRequest(payload);
  }

  @Get()
  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_JOB_REQUESTS)
  async getManyBaseIdAndName() {
    return await this.service.jobRequests();
  }

  @Post('/accept/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.ACCEPT_REJECT_JOB_REQUESTS)
  async acceptJobRequest(
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string
  ) {
    return await this.service.acceptJobRequest(id, user);
  }

  @Post('/reject/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.ACCEPT_REJECT_JOB_REQUESTS)
  async rejectJobRequest(
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string
  ) {
    return await this.service.rejectJobRequest(id, user);
  }

  @Patch(':id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_JOB_REQUEST)
  async updateJob(
    @Param('id') id: string,
    @Body() payload: UpdateJobRequestsDto,
  ) {
    return await this.service.updateJobRequest(id, payload);
  }
}
