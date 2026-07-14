import { Controller, Param, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiConsumes, ApiBody, ApiBearerAuth } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { RolePerms } from '@Constant/role';
import { FilesService } from './services/files.service';

@ApiTags('Files')
@Controller('files')
@ApiBearerAuth()
export class FilesController {
  constructor(private fileService: FilesService) { }

  @Post('/upload/:folderName')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_REQUEST)
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'file image/pdf',
        }
      },
      required: ['file'],
    },
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async create(
    @UploadedFile() files: Express.Multer.File,
    @CurrentUser() user: UserIdentity,
    @Param('folderName') folderName: string,
  ) {
    return await this.fileService.create(files, user, folderName);
  }

  @Post('/avatar')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_REQUEST)
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'file image/pdf',
        }
      },
      required: ['file'],
    },
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async createAvatar(
    @UploadedFile() files: Express.Multer.File,
    @CurrentUser() user: UserIdentity,
  ) {
    return await this.fileService.createAvatar(files, user);
  }

  @Post('/upload-file-pdf/:name/:folderName')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_REQUEST)
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'file image/pdf',
        }
      },
      required: ['file'],
    },
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async createFilePDF(
    @UploadedFile() files: Express.Multer.File,
    @CurrentUser() user: UserIdentity,
    @Param('name') name: string,
    @Param('folderName') folderName: string,
  ) {
    return await this.fileService.createFilePDF(files, name, user, folderName);
  }

  @Post('/upload-file-certificate-pdf/:name/:folderName')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_REQUEST)
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'file image/pdf',
        }
      },
      required: ['file'],
    },
  })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async createFileCertificatePDF(
    @UploadedFile() files: Express.Multer.File,
    @CurrentUser() user: UserIdentity,
    @Param('name') name: string,
    @Param('folderName') folderName: string,
  ) {
    return await this.fileService.createFileCertificatePDF(files, name, user, folderName);
  }
}
