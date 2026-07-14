import { Controller, Get, Param, Query, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import {
  CrudController,
  ParsedRequest,
  CrudRequest,
  ParsedBody,
  Override,
  Crud,
} from '@nestjsx/crud';
import { Response } from 'express';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { AllocationService } from './services/allocations.service';
import { CreateAllocationDto, UpdateAllocationDto } from './dto/index';
import { AllocationEntity } from '@/entities/allocation.entity';

@ApiTags('Allocation')
@Controller('allocations')
@ApiBearerAuth()
@Crud({
  model: {
    type: AllocationEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_ALLOCATIONS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_ALLOCATIONS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_ALLOCATION)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.UPDATE_ALLOCATION)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_ALLOCATION)],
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
  dto: {
    create: CreateAllocationDto,
    update: UpdateAllocationDto,
  },
})
export class AllocationController {
  constructor(public readonly service: AllocationService) { }

  get base(): CrudController<AllocationEntity> {
    return this;
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_ALLOCATION)
  async createOne(@ParsedBody() payload: CreateAllocationDto) {
    return await this.service.create(payload);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.UPDATE_ALLOCATION)
  async updateOne(
    @Param('id') id: string,
    @ParsedRequest() req: CrudRequest,
    @ParsedBody() payload: UpdateAllocationDto,
  ) {
    return await this.service.update(id, payload);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.DELETE_ALLOCATION)
  async deleteOne(@Param('id') id: string, @ParsedRequest() req: CrudRequest) {
    return await this.service.delete(id);
  }

  @Get('download/excel')
  @UseGuards(TokenGuard)
  async download(@Res() res: Response, @Query('date') date: string,@Query('contractType') contractType: string) {
    return await this.service.download(res, date, contractType);
  }

  @Get('/user-allocation')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ALLOCATIONS)
  async getUserAllocation(@Query() req: any) {
    return await this.service.getUserAllocation(req);
  }

  @Get('/user-current-allocation')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ALLOCATIONS_BY_USER_CURRENT)
  async getUserCurrentAllocation(@Query() req: any, @CurrentUser() user: UserIdentity) {
    return await this.service.getUserAllocation(req, user);
  }

  @Get('/user-current')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ALLOCATIONS_BY_USER_CURRENT)
  async getUserCurrentInAllocation(@Query() req: any, @Query('userId') userId: string) {
    return await this.service.getUserCurrentInAllocation(req, userId);
  }

  @Get('/allocation-resource')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ALLOCATIONS)
  async getResourceAllocation(@Query() req: any) {
    return await this.service.getResourceAllocation(req);
  }

  @Get('download/excel/resource-dashboard')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.EXPORT_EXCEL_RESOURCE_DASHBOARD)
  async exportResourceDashboard(@Res() res: Response, @Query('date') date: string) {
    return await this.service.exportResourceDashboard(res, date);
  }

  @Get('/error-in-month')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_TIMEKEEPING)
  async getErrorInMonth(@Query('date') date: string) {
    return await this.service.errorInMonth(date);
  }

  @Get('/allocation-user')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_TIMEKEEPING)
  async getUserAllocationByUser(@Query() req: any) {
    return await this.service.getUserAllocationByUser(req);
  }

  @Get('/fix-time-allocation')
  async fixTimeAllocation(){
    return this.service.fixTimeAllocation();
  }
}
