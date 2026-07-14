import { Body, Controller, Get, Param, Patch, Post, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { CrudController, Override, Crud, ParsedBody } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { TokenGuard } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { ContractHistoryService } from './services/typeEmployee.service';
import { CreateTypeEmployee, UpdateActiveContract } from './dto/create-contract-history';
import { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('type-employees')
@Controller('type-employees')
@ApiBearerAuth()
@Crud({
  model: {
    type: ContractHistoryEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CONTRACTS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_CONTRACTS)],
    },
    createOneBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.CREATE_UPDATE_USER),
      ],
    },
    updateOneBase: {
      decorators: [
        UseGuards(TokenGuard, RolesGuard),
        CUseRoles(RolePerms.CREATE_UPDATE_USER),
      ],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_USER)],
    },
  },
  params: {
    id: {
      field: 'id',
      type: 'uuid',
      primary: true,
    }
  },
  query: {
    sort: [
      {
        field: 'user_id',
        order: 'ASC',
      },
    ],
    alwaysPaginate: true,
  },
  dto: {},

})
export class ContractHistoryController {
  constructor(public readonly service: ContractHistoryService) {
  }

  get base(): CrudController<ContractHistoryEntity> {
    return this;
  }

  @Get(':usename/history')
  @UseGuards(TokenGuard)
  async fetchContractHistoryByUserId(@Param('usename') username: string) {
    return await this.service.fetchContractHistoryByUserId(username);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async createOne(@ParsedBody() payload: CreateTypeEmployee) {
    return await this.service.create(payload);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async updateOne(
    @Param('id') id: string,
    @ParsedBody() payload: CreateTypeEmployee
  ) {
    return await this.service.upload(id, payload);
  }

  @Patch('active-contract/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async updateActive(
    @Param('id') id: string,
    @Body() payload: UpdateActiveContract
  ) {
    return await this.service.activeContract(id, payload);
  }

  @Get('download/excel')
  @UseGuards(TokenGuard)
  async download(@Res() res: Response) {
    return await this.service.download(res);
  }

  @Post('/import/excel')
  @ApiConsumes('multipart/form-data')
  @CUseRoles(RolePerms.IMPORT_EXCEL_CONTRACT_HISTORIES)
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'file excel',
        },
      },
      required: ['file'],
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  @UseGuards(TokenGuard, RolesGuard)
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
  ) {
    await this.service.importContractHistory(file);
    return { success: true };
  }

  @Post('async/department')
  @UseGuards(TokenGuard, RolesGuard)
  async asyncDepartment() {
    return this.service.asyncDepartmentWithContract();
  }
}
