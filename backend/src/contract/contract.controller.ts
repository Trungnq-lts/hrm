import { Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, ParsedRequest, CrudRequest, Override, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { ContractService } from './services/contracts.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { ContractEntity } from '@/entities/contract.entity';

@ApiTags('Contracts')
@Controller('contracts')
@ApiBearerAuth()
@Crud({
  model: {
    type: ContractEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CONTRACTS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CONTRACT_OF_ME)],
    },
    createOneBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.CREATE_UPDATE_CONTRACTS),
      ],
    },
    updateOneBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.CREATE_UPDATE_CONTRACTS),
      ],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_CONTRACT)],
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
        order: 'ASC',
      },
    ],
    join: {},
    alwaysPaginate: true,
  },
  dto: {
    create: CreateContractDto,
    update: UpdateContractDto,
  },
})
export class ContractController {
  constructor(public readonly service: ContractService) { }

  get base(): CrudController<ContractEntity> {
    return this;
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.DELETE_CONTRACT)
  async deleteOne(@Param('id') id: string, @ParsedRequest() req: CrudRequest) {
    return await this.service.delete(id);
  }

  @Post('change-contract/:type/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CHANGE_CONTRACT)
  async changeContract(@Param('id') id: string, @Param('type') type: string) {
    return await this.service.changeContract(id, type);
  }
}
