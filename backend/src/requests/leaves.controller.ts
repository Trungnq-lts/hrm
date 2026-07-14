import { Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { CrudController, Crud, CrudAuth } from '@nestjsx/crud';
import { FileInterceptor } from '@nestjs/platform-express';
import { TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { RolePerms } from '@Constant/role';
import { RequestEntity } from '@/entities/request.entity';
import { RequestService } from './services/requests.service';
import { CreateRequestDto } from '@/requests/dto';
import { checkUserRole } from '@Util/checkrole';
import { RequestTypes } from '@Constant/request';
@ApiTags('Request')
@Controller('me/leaves')
@ApiBearerAuth()
@Crud({
  model: {
    type: RequestEntity,
  },
  routes: {
    only: ['getManyBase', 'deleteOneBase'],
    getManyBase: {
      decorators: [],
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
    },
  },
  query: {
    exclude: ['deletedAt'],
    sort: [
      {
        field: 'start_at',
        order: 'DESC',
      },
    ],
    join: {
      user: {
        allow: ['username', 'email', 'isActive', 'position', 'onus', 'departmentId'],
        eager: true,
      },
      conformer: {
        allow: ['username', 'email', 'isActive', 'position', 'onus'],
        eager: true,
      },
      project: {
        allow: ['title', 'status', 'code', 'description', 'startAt', 'endAt'],
        eager: true,
      },
      reason: {
        allow: ['title', 'content', 'code'],
        eager: true,
      },
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateRequestDto,
  },
})
@UseGuards(TokenGuard)
@CrudAuth({
  property: 'user',
  filter: (user: UserIdentity) => {
    const checkIs = checkUserRole(user, [RolePerms.GET_REQUESTS_BY_PROJECT]);
    if (checkUserRole(user, [RolePerms.GET_REQUESTS])) {
      return { $and: [{ type: RequestTypes.LEAVE }] };
    } else {
      return checkIs
        ? {
          $and: [
            { $or: [{ conformerId: user?.sub }, { userId: user?.sub }] },
            { type: RequestTypes.LEAVE }
          ]
        }
        : { $and: [{ userId: user?.sub }, { type: RequestTypes.LEAVE }] };
    }
  },
})
export class LeaveController {
  constructor(public readonly service: RequestService) { }

  get base(): CrudController<RequestEntity> {
    return this;
  }

  @Post('/import/excel')
  @ApiConsumes('multipart/form-data')
  @CUseRoles(RolePerms.IMPORT_EXCEL)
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
    await this.service.uploadFileLeaveExcel(file);
    return { success: true };
  }

}
