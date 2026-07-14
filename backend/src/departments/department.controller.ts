import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, ParsedRequest, CrudRequest, Override, Crud } from '@nestjsx/crud';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { RolePerms } from '@Constant/role';
import { DepartmentService } from './services/departments.service';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/';
import { DepartmentEntity } from '@/entities/department.entity';

@ApiTags('Department')
@Controller('departments')
@ApiBearerAuth()
@Crud({
  model: {
    type: DepartmentEntity,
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
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.CREATE_UPDATE_DEPARTMENT),
      ],
    },
    updateOneBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.CREATE_UPDATE_DEPARTMENT),
      ],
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
        order: 'ASC',
      },
    ],
    join: {
      users: {
        eager: true,
      },
      company: {
        eager: true,
      }
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateDepartmentDto,
    update: UpdateDepartmentDto,
  },
})
export class DepartmentController {
  constructor(public readonly service: DepartmentService) {}

  get base(): CrudController<DepartmentEntity> {
    return this;
  }

  @Override()
  @UseGuards(TokenGuard,RolesGuard)
  @CUseRoles(RolePerms.GET_DEPARTMENTS)
  async getMany(@Query() param){
    return await this.service.getDepartments(param)
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.DELETE_DEPARTMENT)
  async deleteOne(@Param('id') id: string, @ParsedRequest() req: CrudRequest) {
    return await this.service.delete(id);
  }

  @Get('total-employee-in-project')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_DEPARTMENTS)
  async fetchTotalEmployeeInProject() {
    return await this.service.fetchTotalEmployeeInProject();
  }

  @Get('list')
  async listDepartment() {
    return await this.service.listDepartment();
  }
}
