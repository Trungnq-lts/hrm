import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, ParsedRequest, CrudRequest, Override, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { MarketEntity } from '@/entities/market.entity';
import { MarketServices } from './services/market.services';
import { CreateMarketDto } from './dto';

@ApiTags('Markets')
@Controller('markets')
@ApiBearerAuth()
@Crud({
  model: {
    type: MarketEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_MARKETS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_MARKETS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_MARKETS)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_MARKETS)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_MARKETS)],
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
        field: 'createdAt',
        order: 'ASC'
      },
      {
        field: 'code',
        order: 'ASC'
      }
    ],
    join: {},
    alwaysPaginate: true,
  },
  dto: {
    create: CreateMarketDto,
  },
})
export class MarketController {
  constructor(public readonly service: MarketServices) {}

  get base(): CrudController<MarketEntity> {
    return this;
  }
  
  @Post()
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_MARKETS)
  async creatrMarket(@Body() market: CreateMarketDto){
    return await this.service.createMarket(market);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.DELETE_MARKETS)
  async deleteOne(@Param('id') id: string, @ParsedRequest() req: CrudRequest) {
    return await this.service.delete(id);
  }
}
