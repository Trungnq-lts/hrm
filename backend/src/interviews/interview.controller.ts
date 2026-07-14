import { Body, Controller, Get, Param, Patch, Post, UploadedFile, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { InterviewService } from './services/interview.service';
import { CreateInterviewDto, UpdateInterviewDto } from './dto';
import { InterviewEntity } from '@/entities/interview.entity';

@ApiTags('interviews')
@Controller('interviews')
@ApiBearerAuth()
@Crud({
  model: {
    type: InterviewEntity,
  },
  routes: {
    only: ['getOneBase', 'deleteOneBase'],
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_INTERVIEW)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_INTERVIEW)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_INTERVIEW)],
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
      cvSkills: { eager: true },
      cvHistory: { eager: true },
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateInterviewDto,
  },
})
export class InterviewController {
  constructor(public readonly service: InterviewService) { }
  get base(): CrudController<InterviewEntity> {
    return this;
  }

  @Post('create')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_INTERVIEW)
  async createCV(
    @CurrentUser() user: UserIdentity,
    @Body() payload: CreateInterviewDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.service.createInterview(user, payload);
  }

  @Get('all')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_INTERVIEW)
  async getCompanyUsers() {
    return await this.service.interviews();
  }

  @Get(':id/round-results')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_INTERVIEW)
  async getRoundResults(@Param('id') id: string,) {
    return await this.service.getRoundResults(id);
  }

  @Patch(':id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_INTERVIEW)
  async updateOne(
    @Param('id') id: string,
    @Body() payload: UpdateInterviewDto,
  ) {
    return await this.service.updateInterview(id, payload);
  }

}
