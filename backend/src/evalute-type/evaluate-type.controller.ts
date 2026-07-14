import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { CreateEvaluateTypeDto } from './dto';
import { EvaluateTypeService } from './services/evaluate.service';
import { EvaluateTypeEntity } from '@/entities/evaluate-type.entity';

@ApiTags('evaluate-type')
@Controller('evaluate-types')
@ApiBearerAuth()
@Crud({
  model: {
    type: EvaluateTypeEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase',],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CANDIDATE)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CANDIDATE)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_CANDIDATE)],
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
    create: CreateEvaluateTypeDto,
  },
})
export class EvaluateTypeController {
  constructor(public readonly service: EvaluateTypeService) { }
  get base(): CrudController<EvaluateTypeEntity> {
    return this;
  }
}
