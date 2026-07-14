import { Controller, Get, Param, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, ParsedRequest, CrudRequest, Override, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { CustomerEntity } from '@/entities/customer.entity';
import { CustomerService } from './services/customers.service';
import { CreateCustomerDto, QueryParamsCustomerDto, UpdateCustomerDto } from './dto';

@ApiTags('Customer')
@Controller('customers')
@ApiBearerAuth()
@Crud({
  model: {
    type: CustomerEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CUSTOMERS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CUSTOMERS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_CUSTOMER)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_CUSTOMER)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_CUSTOMER)],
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
      {
        field: 'company',
        order: 'ASC'
      }
    ],
    join: {},
    alwaysPaginate: true,
  },
  dto: {
    create: CreateCustomerDto,
    update: UpdateCustomerDto,
  },
})
export class CustomerController {
  constructor(public readonly service: CustomerService) {}

  get base(): CrudController<CustomerEntity> {
    return this;
  }

  @Get('/id-and-name-customer')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ID_NAME_CUSTOMERS)
  async getManyBaseIdAndName() {
    return await this.service.getManyBaseIdAndName();
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.DELETE_CUSTOMER)
  async deleteOne(@Param('id') id: string, @ParsedRequest() req: CrudRequest) {
    return await this.service.delete(id);
  }

  @Get('/list')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_CUSTOMERS)
  async getCustomerWithMarket(@Query() params: QueryParamsCustomerDto) 
  {
    return await this.service.getCustomerWithMarket(params);
  }

  @Get('/list-in-timeRange')
  @UseGuards(TokenGuard, RolesGuard)
  async getCustomersInTimeRange(@Query('time') time: string) {
    return await this.service.getCustomersInTimeRange(time);
  }

  @Get('/markets-in-timeRange')
  @UseGuards(TokenGuard, RolesGuard)
  async getmarketsInTimeRange(@Query('time') time: string) {
    return await this.service.getmarketsInTimeRange(time);
  }
}
