import { UpdateOTRequestDto } from './dto/index';
import { Body, Controller, Get, Param, Patch, Post, UploadedFile, UseGuards, Res, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, ParsedRequest, CrudRequest, ParsedBody, Override, Crud } from '@nestjsx/crud';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolePerms } from '@Constant/role';
import { ReasonTypeLeaveCodes, ReasonTypeOTCodes } from '@Constant/reason-type';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { RequestEntity } from '@/entities/request.entity';
import { RequestService } from './services/requests.service';
import { CreateRequestDto, ApproveRequestDto, RejectRequestDto, UpdateRequestDto, ReviewRequestDto } from '@/requests/dto';
import { PmCreateOtDto } from './dto/PmCreateOt.dto';
import { Response } from 'express';

@ApiTags('Request')
@Controller('requests')
@ApiBearerAuth()
@Crud({
  model: {
    type: RequestEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_REQUESTS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_REQUESTS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_REQUEST)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.UPDATE_REQUEST)],
    },
    deleteOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.DELETE_REQUEST)],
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
        allow: ['username', 'email', 'isActive', 'position', 'department'],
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
        allow: ['title', 'content', 'code', 'reasonType'],
        eager: true,
      },
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateRequestDto,
    update: UpdateRequestDto,
  },
})
export class RequestController {
  constructor(public readonly service: RequestService) { }

  get base(): CrudController<RequestEntity> {
    return this;
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_REQUEST)
  async createOne(
    @CurrentUser() user: UserIdentity,
    @ParsedBody() payload: CreateRequestDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return await this.service.create(user, payload);
  }

  @Post('/pm-createOt')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_REQUEST)
  async pmCreateOT(
    @CurrentUser() user: UserIdentity,
    @ParsedRequest() req: CrudRequest,
    @Body() payload: PmCreateOtDto,
  ) {
    return await this.service.pmCreateOtOfTeam(user, payload);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.UPDATE_REQUEST)
  async updateOne(
    @Param('id') id: string,
    @CurrentUser() user: UserIdentity,
    @ParsedRequest() req: CrudRequest,
    @ParsedBody() payload: UpdateRequestDto,
  ) {
    return await this.service.update(id, user, payload);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.DELETE_REQUEST)
  async deleteOne(@Param('id') id: string) {
    return await this.service.delete(id);
  }

  @Patch('/approve/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.APPROVE_REJECT_LEAVE_REQUEST_NORMAL)
  async approve(
    @CurrentUser() user: UserIdentity,
    @Param('id') id: string,
    @Body() payload: ApproveRequestDto,
  ) {
    return await this.service.approve(id, user, payload);
  }

  @Patch('/reject/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.APPROVE_REJECT_LEAVE_REQUEST_NORMAL)
  async reject(@Param('id') id: string, @Body() payload: RejectRequestDto) {
    return await this.service.reject(id, payload);
  }

  @Post('/review')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.REVIEW_REQUEST)
  async review(
    @CurrentUser() user: UserIdentity,
    @Body() payload: ReviewRequestDto
  ) {
    return await this.service.review(user, payload);
  }

  @Post('/approve-multiple')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.APPROVE_REJECT_LEAVE_REQUEST_NORMAL)
  async approveMultipleRequest(
    @CurrentUser() user: UserIdentity,
    @Body() payload: ReviewRequestDto
  ) {
    return await this.service.approveMultipleRequest(user, payload);
  }

  @Get('/codes')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_REQUESTS)
  async fetchRequestCodes() {
    return {
      leave: Object.values(ReasonTypeLeaveCodes),
      ot: Object.values(ReasonTypeOTCodes),
    };
  }

  @Get('download/excel')
  @UseGuards(TokenGuard)
  async download(@Res() res: Response, @Query('date') date: string) {
    return await this.service.download(res, date);
  }

  @Get('download/excel/ot')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.EXPORT_EXCEL_RESOURCE_DASHBOARD)
  async downloadExcelOT(@Res() res: Response, @Query('date') date: string) {
    return await this.service.downloadExcelOT(res, date);
  }

  @Post('update-ot-day/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.REVIEW_REQUEST)
  async updateOTDay(
    @Param('id') id: string,
    @Body() payload: UpdateOTRequestDto
  ) {
    return await this.service.updateOTDay(id, payload);
  }

  @Get('report/sum-ot')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.VIEW_REPORT)
  async sumOTDaysUser(@Query() params: any) {
    return await this.service.sumOTDaysUser(params);
  }

  @Get('report/off-day-user')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.VIEW_REPORT)
  async getReportOffDayAndLeaveRequestUser(@Query() params: any) {
    return await this.service.getReportOffDayAndLeaveRequestUser(params);
  }

}
