import { Body, Controller, Get, Param, Post, UploadedFile, UseGuards,} from '@nestjs/common';
import { ApiTags, ApiBearerAuth,} from '@nestjs/swagger';
import { CrudController, Override, Crud, } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { CreateCandidateDto, } from './dto';
import { CandidateEntity } from '@/entities/candidate.entity';
import { CandidateService } from './service/candidate.service';

@ApiTags('Candidate')
@Controller('candidate')
@ApiBearerAuth()
@Crud({
  model: {
    type: CandidateEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CANDIDATE)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CANDIDATE)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_CANDIDATE)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_CANDIDATE)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_CANDIDATE)],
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
      jobRequests: { eager: true, allow: ['name', 'id'], },
      cv: { eager: true, allow: ['name', 'id', 'email', 'phone', 'note'], },
      cvHistory: { eager: true },
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateCandidateDto,
  },
})
export class CandidateController {
  constructor(public readonly service: CandidateService) { }
  get base(): CrudController<CandidateEntity> {
    return this;
  }

  @Get('/candidates/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_CANDIDATE)
  async detailJob(
    @Param('id') id: string,
  ) {
    return await this.service.detail(id);
  }

  @Override()
  @Post()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_CANDIDATE)
  async createCV(
    @CurrentUser() user: UserIdentity,
    @Body() payload: CreateCandidateDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.service.create(payload);
  }
}
