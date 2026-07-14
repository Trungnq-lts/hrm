import { Body, Controller, Get, Param, Patch, Post, UploadedFile, UseGuards, Res, Query, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { CrudController, ParsedRequest, CrudRequest, ParsedBody, Override, Crud } from '@nestjsx/crud';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolePerms } from '@Constant/role';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { TicketEntity } from '@/entities/ticket.entity';
import { TicketService } from './services/tickets.service';
import { CreateTicketDto, UpdateTicketDto } from './dto';
import { TicketDto } from '@/request-tickets/dto';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('Ticket')
@Controller('tickets')
@ApiBearerAuth()
@Crud({
  model: {
    type: TicketEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_TICKETS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_TICKETS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_TICKET)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.UPDATE_TICKET)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_TICKET)],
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
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateTicketDto,
    update: UpdateTicketDto,
  },
})
export class TicketController {
  constructor(public readonly service: TicketService) { }

  get base(): CrudController<TicketEntity> {
    return this;
  }

  @Post('/create')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_TICKET)
  async createTicket(
    @CurrentUser() user: UserIdentity,
    @Body() payload: TicketDto[],
  ) {
    return await this.service.createTicket(user, payload);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.UPDATE_TICKET)
  async updateOne(
    @Param('id') id: string,
    @CurrentUser() user: UserIdentity,
    @ParsedBody() payload: TicketDto,
  ) {
    return await this.service.update(id, user, payload);
  }

  @Get('/list')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_TICKETS)
  async listTicket(
    @Query() payload:TicketDto
  ) {
    return await this.service.listTicket(payload);
  }

  @Get('/list-ticket-avaiable')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_MY_TICKET)
  async listTicketAvaiable() {
    return await this.service.listTicketAvaiable();
  }

  @Get('/my-ticket')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_MY_TICKET)
  async myTicket(@CurrentUser() user: UserIdentity,) {
    return await this.service.myTicket(user);
  }

  @Get('/history')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_TICKETS)
  async listTicketHistory(
    @Query() payload: any
  ) {
    return await this.service.listTicketHistory(payload);
  }

  @Post('/import')
  @ApiConsumes('multipart/form-data')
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
  @CUseRoles(RolePerms.CREATE_TICKET)
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
  ) {
    const success = await this.service.startUploadFile(file);
    return {
      success: success,
    };
  }
}
