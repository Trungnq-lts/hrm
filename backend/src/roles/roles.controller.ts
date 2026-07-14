import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import {
  Crud,
  CrudController,
  CrudRequest,
  Override,
  ParsedBody,
  ParsedRequest,
} from '@nestjsx/crud';
import { PermissionGroup, RolePerms } from '@Constant/role';
import { ErrorMessages } from '@Constant/error';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { CBadRequestException } from '@Common/exception';
import { RoleEntity } from '@/entities/role.entity';
import { CreateRoleDto } from './dto/create_role.dto';
import { InitRoleService } from './services/ini_role.service';
import { RoleService } from './services/roles.service';

@ApiTags('Role')
@Controller('roles')
@ApiBearerAuth()
@Crud({
  model: {
    type: RoleEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_ROLES)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_ROLES)],
    },
  },
  params: {
    id: {
      field: 'id',
      type: 'number',
      primary: true,
    },
  },
  query: {
    join: {
      parent: {
        allow: ['name', 'id'],
        eager: true,
      },
    },
    sort: [
      {
        field: 'name',
        order: 'ASC',
      },
    ],
  },
})
export class RoleController {
  constructor(public readonly service: RoleService, public readonly roleService: InitRoleService) { }
  get base(): CrudController<RoleEntity> {
    return this;
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_ROLE)
  async createOne(@ParsedRequest() req: CrudRequest, @ParsedBody() payload: CreateRoleDto) {
    const role = new RoleEntity();
    role.name = payload.name;
    role.permissions = payload.permissions;
    role.slug = payload.slug;
    role.roleId = payload.roleId;
    const re = await this.base.createOneBase(req, role);
    this.roleService.onModuleInit();
    return re;
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.DELETE_ROLE)
  async deleteOne(@ParsedRequest() req: CrudRequest) {
    const role = await this.base.getOneBase(req);
    if (!role.isCanEdit) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_DELETE_ROLE);
    }
    const re = await this.base.deleteOneBase(req);
    this.roleService.onModuleInit();
    return re;
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_ROLE)
  async updateOne(@ParsedRequest() req: CrudRequest, @ParsedBody() payload: CreateRoleDto) {
    const role = await this.base.getOneBase(req);
    if (role.isCanEdit) {
      role.name = payload.name;
      role.slug = payload.slug;
    }
    role.permissions = payload.permissions;
    role.updatedAt = new Date();
    if (role.id !== payload.roleId) {
      role.roleId = payload.roleId;
      role.parent.id = payload.roleId;
    }
    const re = await this.base.updateOneBase(req, role);
    this.roleService.onModuleInit();
    return re;
  }

  @Get('/permissions')
  @ApiOperation({
    description: 'Fetch permissions',
  })
  @UseGuards(TokenGuard)
  async getPermission() {
    return PermissionGroup;
  }
}
