import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { SkillService } from './services/skill.service';
import { SkillEntity } from '@/entities/skill.entity';
import { CreateSkillDto, UpdateSkillDto } from './dto';

@ApiTags('Skill')
@Controller('skill')
@ApiBearerAuth()
@Crud({
  model: {
    type: SkillEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase',],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_EVALUATE)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_EVALUATE)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_EVALUATE)],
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
  dto: {
    create: CreateSkillDto,
    update: UpdateSkillDto,
  },
})
export class SkillController {
  constructor(public readonly service: SkillService) { }

  get base(): CrudController<SkillEntity> {
    return this;
  }
}
