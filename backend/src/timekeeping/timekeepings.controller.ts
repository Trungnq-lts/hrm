import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { TimekeepingService } from './services/timekeepings.service';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { Response } from 'express';
import { GetTimeKeepingDTO } from './dto';

@ApiTags('Timekeeping')
@Controller('timekeepings')
@ApiBearerAuth()
@Crud({
  model: {
    type: TimeKeepingEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase'],
    getManyBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.GET_TIMEKEEPING),
      ],
    },
    getOneBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.GET_TIMEKEEPING),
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
        field: 'in_at',
        order: 'DESC',
      },
      {
        field: 'out_at',
        order: 'DESC',
      },
    ],
    alwaysPaginate: true,
  },
  dto: {},
})
export class TimekeepingController {
  constructor(public readonly service: TimekeepingService) { }

  get base(): CrudController<TimeKeepingEntity> {
    return this;
  }

  @Get('download/excel')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_TIMEKEEPING)
  async downloadExcel(@Res() res: Response, @Query('date') date?: string) {
    return await this.service.downloadExcel(res, date);
  }

  @Get('ot/timekeeping')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_TIMEKEEPING)
  async getTimeKeepingInDay(@Query() req: any) {
    return await this.service.getTimeKeepingInDay(req);
  }

  @Get('/list')
  async listTimekeeping(
    @Query() params:GetTimeKeepingDTO
  ) {
    return await this.service.listTimekeeping(params);
  }

  @Get('/current-timekeeping')
  async getCurrentTimekeeping() {
    return await this.service.getCurrentTimekeeping();
  }
  
}
