import { Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { CrudController, Crud, CrudAuth, Override, ParsedBody, CrudRequest, ParsedRequest } from '@nestjsx/crud';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { CUseRoles } from '@Decorator/user.role';
import { RequestTypes } from '@Constant/request';
import { RolePerms } from '@Constant/role';
import { RequestEntity } from '@/entities/request.entity';
import { RequestService } from './services/requests.service';
import { checkUserRole } from '@Util/checkrole';
import { FileInterceptor } from '@nestjs/platform-express';
import { RolesGuard } from '@Decorator/roles.guard';
import { CreateRequestDto } from '@/requests/dto';

@ApiTags('Request')
@Controller('me/ots')
@ApiBearerAuth()
@Crud({
  model: {
    type: RequestEntity,
  },
  routes: {
    only: ['getManyBase'],
    getManyBase: {
      decorators: [],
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
      return { $and: [{ type: RequestTypes.OT }] };
    } else {
      return checkIs
        ? {
          $and: [
            { $or: [{ conformerId: user.sub }, { userId: user.sub }] },
            { type: RequestTypes.OT }
          ]
        }
        : { $and: [{ userId: user.sub }, { type: RequestTypes.OT }] };
    }
  },
})
export class OTController {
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
    @CurrentUser() userIdentity: UserIdentity,
    @UploadedFile() file: Express.Multer.File,
  ) {
    await this.service.uploadFileOTExcel(userIdentity, file);
    return {
      success: true,
    };
  }
}
