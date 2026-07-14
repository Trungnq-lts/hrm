import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, } from '@nestjs/swagger';
import { CrudController, Crud, CrudAuth } from '@nestjsx/crud';
import { TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolePerms } from '@Constant/role';
import { RequestEntity } from '@/entities/request.entity';
import { RequestService } from './services/requests.service';
import { checkUserRole } from '@Util/checkrole';
import { CreateRequestDto } from '@/requests/dto';

@ApiTags('Request')
@Controller('me/my-request')
@ApiBearerAuth()
@Crud({
  model: {
    type: RequestEntity,
  },
  routes: {
    only: ['getManyBase'],
    getManyBase: {
      decorators: [],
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
        field: 'start_at',
        order: 'DESC',
      },
    ],
    join: {
      user: {
        allow: ['username', 'fullname', 'email', 'isActive', 'position', 'department'],
        eager: true,
      },
      conformer: {
        allow: ['username', 'email', 'isActive', 'position', 'department'],
        eager: true,
      },
      project: {
        allow: ['title', 'status', 'code', 'description', 'startAt', 'endAt'],
        eager: true,
      },
      reason: {
        allow: ['title', 'content', 'code'],
        eager: true,
      },
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateRequestDto,
  },
})
@UseGuards(TokenGuard)
@CrudAuth({
  property: 'user',
  filter: (user: UserIdentity) => {
    const checkIs = checkUserRole(user, [RolePerms.GET_REQUESTS_BY_PROJECT]);
    if (checkUserRole(user, [RolePerms.GET_REQUESTS])) {
      return;
    } else {
      return checkIs
        ? {
          $and: [
            { $or: [{ conformerId: user.sub }, { userId: user.sub }] },
          ]
        }
        : { $and: [{ userId: user.sub }] };
    }
  },
})
export class MeRequestController {
  constructor(public readonly service: RequestService) { }

  get base(): CrudController<RequestEntity> {
    return this;
  }
}
