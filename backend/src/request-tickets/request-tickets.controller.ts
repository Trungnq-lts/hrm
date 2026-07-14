import { Body, Controller, Get, Param, Patch, Post, UploadedFile, UseGuards, Res, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, ParsedRequest, CrudRequest, ParsedBody, Override, Crud } from '@nestjsx/crud';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolePerms } from '@Constant/role';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { ApproveRequestTicketDto, CreateRequestTicketDto, RejectRequestTicketDto, UpdateRequestTicketDto } from './dto';
import { RequestTicketService } from './services/request-tickets.service';
import { RequestTicketEntity } from '@/entities/request-ticket.entity';

@ApiTags('Request-ticket')
@Controller('request-tickets')
@ApiBearerAuth()
@Crud({
  model: {
    type: RequestTicketEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_REQUEST_TICKETS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_REQUEST_TICKETS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_REQUEST_TICKET)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_MY_TICKET)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_REQUEST_TICKET)],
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
        field: 'created_at',
        order: 'DESC',
      },
    ],
    join: {
      user: {
        allow: ['username', 'email', 'isActive', 'position', 'department','fullname'],
        eager: true,
      },
      requestTicketPivot:{
        eager:true,
      }
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateRequestTicketDto,
    update: UpdateRequestTicketDto,
  },
})
export class RequestTicketController {
  constructor(public readonly service: RequestTicketService) { }

  get base(): CrudController<RequestTicketEntity> {
    return this;
  }

  @Post('/create')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_REQUEST_TICKET)
  async create(
    @CurrentUser() user: UserIdentity,
    @ParsedRequest() req: CrudRequest,
    @Body() payload: CreateRequestTicketDto,
  ) {
    return await this.service.create(user, payload);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.UPDATE_REQUEST_TICKET)
  async updateOne(
    @Param('id') id: string,
    @CurrentUser() user: UserIdentity,
    @ParsedRequest() req: CrudRequest,
    @ParsedBody() payload: UpdateRequestTicketDto,
  ) {
    return await this.service.update(id, user, payload);
  }

  @Patch('/approve/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.APPROVE_REJECT_REQUEST_TICKET)
  async approve(
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string,
    @Body() payload: ApproveRequestTicketDto,
  ) {
    return await this.service.approve(id, user, payload);
  }

  @Patch('/reject/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.APPROVE_REJECT_REQUEST_TICKET)
  async reject(
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string,
    @Body() payload: RejectRequestTicketDto) {
    return await this.service.reject(id, user,payload);
  }

  @Get('/provide')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_REQUEST_TICKETS)
  async listProvideRequest(
    @CurrentUser() user: UserIdentity,
    @Query() payload: any) {
    return await this.service.listProvideRequest(payload);
  }

  @Get('/return')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_REQUEST_TICKETS)
  async listReturnRequest(
    @CurrentUser() user: UserIdentity,
    @Query() payload: any) {
    return await this.service.listReturnRequest(payload);
  }

  @Post('/recall')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_REQUEST_TICKET)
  async createRecall(
    @ParsedRequest() req: CrudRequest,
    @Body() payload: CreateRequestTicketDto,
  ) {
    return await this.service.createRecall(payload);
  }
}
