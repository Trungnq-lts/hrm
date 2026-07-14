import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud, CrudAuth } from '@nestjsx/crud';
import { TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolePerms } from '@Constant/role';
import { checkUserRole } from '@Util/checkrole';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { UserProjectService } from './services/userProject.service';

@ApiTags('Project')
@Controller('me/my-project')
@ApiBearerAuth()
@Crud({
  model: {
    type: UserProjectEntity,
  },
  routes: {
    only: ['getManyBase'],
    getManyBase: {
      decorators: [],
    }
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
        field: 'create_at',
        order: 'ASC'
      }
    ],
    join: {
      project: {
        eager: true,
      },
      user: {
        eager: true,
      },
    },
    alwaysPaginate: true,
  },
  dto: {
  },
})
@UseGuards(TokenGuard)
@CrudAuth({
  property: 'user',
  filter: (user: UserIdentity) => {
    const isGetAll = checkUserRole(user, [RolePerms.GET_ALL_PROJECTS]);
    if (isGetAll) {
      return;
    } else {
      return { $and: [{ userId: user.sub }] };
    }
  },
})
export class MeProjectController {
  constructor(public readonly service: UserProjectService) { }

  get base(): CrudController<UserProjectEntity> {
    return this;
  }
}
