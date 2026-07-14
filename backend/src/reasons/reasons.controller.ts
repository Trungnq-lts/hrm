import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { ReasonEntity } from '@/entities/reason.entity';
import { ReasonService } from './services/reasons.service';
import { CreateReasonDto, UpdateReasonDto } from './dto';

@ApiTags('Reason')
@Controller('reasons')
@ApiBearerAuth()
@Crud({
  model: {
    type: ReasonEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase'],
    getManyBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.CREATE_REQUEST, RolePerms.UPDATE_REQUEST),
      ],
    },
    getOneBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.CREATE_REQUEST, RolePerms.UPDATE_REQUEST),
      ],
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
    exclude: [],
    sort: [
      {
        field: 'title',
        order: 'ASC',
      },
    ],
    join: {
      reasonType: {
        allow: ['title', 'content', 'code'],
        eager: true,
      },
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateReasonDto,
    update: UpdateReasonDto,
  },
})
export class ReasonController {
  constructor(public readonly service: ReasonService) { }

  get base(): CrudController<ReasonEntity> {
    return this;
  }
}
