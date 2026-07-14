import { Controller, UseGuards, Get } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { CompanyEntity } from '@/entities/company.entity';
import { CompanyService } from './services/company.service';

@ApiTags('Company')
@Controller('company')
@ApiBearerAuth()
@Crud({
  model: {
    type: CompanyEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_COMPANYS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_COMPANYS)],
    },
    createOneBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.CREATE_UPDATE_COMPANYS),
      ],
    },
    updateOneBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.CREATE_UPDATE_COMPANYS),
      ],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_COMPANYS)],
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
        order: 'ASC',
      },
    ],
    join: {},
    alwaysPaginate: true,
  },
  dto: {},
})
export class CompanyController {
  constructor(public readonly service: CompanyService) { }

  get base(): CrudController<CompanyEntity> {
    return this;
  }

  @Get('users')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_COMPANYS)
  async getCompanyUsers() {
    return await this.service.getCompanyUsers();
  }
}


