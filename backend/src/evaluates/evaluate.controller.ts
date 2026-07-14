import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { EvaluateEntity } from '@/entities/evaluate.entity';
import { CreateEvaluateDto } from './dto';
import { EvaluateService } from './services/evaluate.service';

@ApiTags('evaluates')
@Controller('evaluates')
@ApiBearerAuth()
@Crud({
  model: {
    type: EvaluateEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_EVALUATE)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_EVALUATE)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_EVALUATE)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_EVALUATE)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_EVALUATE)],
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
    create: CreateEvaluateDto,
  },
})
export class EvaluateController {
  constructor(public readonly service: EvaluateService) { }
  get base(): CrudController<EvaluateEntity> {
    return this;
  }
}
