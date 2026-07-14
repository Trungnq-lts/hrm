import { Body, Controller, Get, Param, Patch, Post, UploadedFile, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Override, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard, } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { CreateOnboardDto, UpdateOnboardDto } from './dto';
import { OnboardEntity } from '@/entities/onboard.entity';
import { OnboardService } from './services/onboards.service';

@ApiTags('onboards')
@Controller('onboards')
@ApiBearerAuth()
@Crud({
  model: {
    type: OnboardEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'updateOneBase'],
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_ONBOARDS)],
    },
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_ONBOARDS)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_ONBOARD)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_ONBOARD)],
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
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateOnboardDto,
    update: UpdateOnboardDto,
  },
})
export class OnboardController {
  constructor(public readonly service: OnboardService) { }
  get base(): CrudController<OnboardEntity> {
    return this;
  }

  @Get()
  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ONBOARDS)
  async getOffer() {
    return await this.service.getOnboards();
  }

  @Patch(':id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_ONBOARD)
  async updateOne(
    @Param('id') id: string,
    @Body() payload: UpdateOnboardDto,
  ) {
    return await this.service.updateOnboard(id, payload);
  }

  @Post('create-onboard')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_CV)
  async createOnboard(
    @Body() payload: CreateOnboardDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.service.createOnboard(payload);
  }

}
