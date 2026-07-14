import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { RoomEntity } from '@/entities/room.entity';
import { RoomService } from './services/room.service';

@ApiTags('Room')
@Controller('room')
@ApiBearerAuth()
@Crud({
  model: {
    type: RoomEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase',],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_ID_NAME_USERS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_ID_NAME_USERS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_ID_NAME_USERS)],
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
        order: 'ASC'
      },
    ],
    join: {},
    alwaysPaginate: true,
  },
})
export class RoomController {
  constructor(public readonly service: RoomService) { }
  get base(): CrudController<RoomEntity> {
    return this;
  }
}
