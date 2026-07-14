import { Controller, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud, CrudAuth } from '@nestjsx/crud';
import { AllocationService } from './services/allocations.service';
import { AllocationEntity } from '@/entities/allocation.entity';
import { TokenGuard, UserIdentity } from '@Decorator/auth.decorator';

@ApiTags('Allocation')
@Controller('me-allocations')
@ApiBearerAuth()
@Crud({
  model: {
    type: AllocationEntity,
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
        field: 'created_at',
        order: 'DESC',
      },
    ],
    join: {
      project: {
        eager: true,
        exclude: ['createdAt'],
      },
      user: {
        allow: ['username', 'email', 'isActive', 'position', 'onus'],
        eager: true,
      },
    },
    alwaysPaginate: true,
  },
})
@UseGuards(TokenGuard)
@CrudAuth({
  property: 'user',
  filter: (user: UserIdentity) => {
    return {
      userId: user.sub,
    };
  },
  or: (user: UserIdentity) => {
    return { userId: user.sub };
  },
})
export class MeAllocationController {
  constructor(public readonly service: AllocationService) {}

  get base(): CrudController<AllocationEntity> {
    return this;
  }
}
