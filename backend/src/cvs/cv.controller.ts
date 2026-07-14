import { Body, Controller, Get, Param, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { CrudController, ParsedRequest, CrudRequest, Override, Crud, ParsedBody } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { CvEntity } from '@/entities/cv.entity';
import { CvService } from './services/cv.service';
import { CreateCvDto, UpdateCvDto } from './dto';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('Cv')
@Controller('cvs')
@ApiBearerAuth()
@Crud({
  model: {
    type: CvEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CVS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CANDIDATE)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_CV)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_CV)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_CV)],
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
      interviews: { eager: true }
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateCvDto,
    update: UpdateCvDto,
  },
})
export class CvController {
  constructor(public readonly service: CvService) { }
  get base(): CrudController<CvEntity> {
    return this;
  }

  @Post('create-cv')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_CV)
  async createCV(
    @CurrentUser() user: UserIdentity,
    @Body() payload: CreateCvDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.service.createCV(user, payload);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_CV)
  async updateOne(
    @Param('id') id: string,
    @CurrentUser() user: UserIdentity,
    @ParsedRequest() req: CrudRequest,
    @ParsedBody() payload: CreateCvDto,
  ) {
    return await this.service.updateCV(id, payload);
  }

  @Get(':id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_CV)
  async detailOne(
    @Param('id') id: string,
  ) {
    return await this.service.cvDetails(id);
  }

  @Get('/user')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ID_NAME_USERS)
  async getUsers() {
    return await this.service.getUsers();
  }

  @Post('/import/excel')
  @ApiConsumes('multipart/form-data')
  @CUseRoles(RolePerms.CREATE_UPDATE_CV)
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
  async uploadFile(
    @CurrentUser() userIdentity: UserIdentity,
    @UploadedFile() file: Express.Multer.File,
  ) {
    await this.service.importFileCv(file);
    return {
      success: true,
    };
  }
}
