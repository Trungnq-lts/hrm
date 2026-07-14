import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiBody, ApiConsumes } from '@nestjs/swagger';
import {
  Crud,
  CrudController,
  CrudRequest,
  Override,
  ParsedBody,
  ParsedRequest,
} from '@nestjsx/crud';
import * as bcrypt from 'bcrypt';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { UserEntity } from '@/entities/user.entity';
import { CreateUserDto } from './dto/create_user.dto';
import { BackupOffDayDto, ReserveOffDayDto, UpdateUserDto } from './dto/update-user.dto';
import { BanUserDto } from './dto/ban-user.dto';
import { UserService } from './services/users.service';
import { UserPosition, USER_SALT_PASSWORD, UserStatus, UserContract, UserRoles, UserLevels, UserTeams, UserHistoryTypes } from '@Constant/user';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { UserReportRes } from './res';

@ApiTags('User')
@Controller('users')
@ApiBearerAuth()
@Crud({
  model: {
    type: UserEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase'],
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_USERS)],
    },
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_USERS)],
    },
    updateOneBase: {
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
    exclude: ['password', 'agencyName'],
    sort: [
      {
        field: 'create_at',
        order: 'DESC'
      },
    ],
    join: {
      role: {
        allow: ['name', 'id'],
        eager: true,
      },
      file: {
        allow: ['name', 'type'],
        eager: true,
      },
      contractHistory: {
        eager: true,
      },
      department: {
        allow: ['name', 'code', 'companyId'],
        eager: true,
      },
      userWorkingHour:{
        eager: true,
      }
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateUserDto,
  },
})
export class UserController {
  constructor(
    public readonly service: UserService
  ) { }

  get base(): CrudController<UserEntity> {
    return this;
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async createOne(
    @ParsedRequest() req: CrudRequest,
    @ParsedBody() payload: CreateUserDto,
    @CurrentUser() user: UserIdentity
  ) {
    return await this.service.create(user, payload);
  }

  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async updateOne(
    @ParsedRequest() req: CrudRequest,
    @ParsedBody() payload: UpdateUserDto,
    @Param('id') id: string,
    @CurrentUser() user: UserIdentity
  ) {
    const userHistory = await this.base.getOneBase(req);
    await this.service.saveDataUserHistory(userHistory,user,UserHistoryTypes.INFORMATION);
    return await this.service.update(user, payload, id);
  }

  @Patch('/ban/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async updateBan(@Param('id') id: string, @Body() payload: BanUserDto,@CurrentUser() userUpdate:UserIdentity) {
    return await this.service.updateBan(id, payload,userUpdate);
  }

  @Get('/positions')
  @UseGuards(TokenGuard)
  @ApiOperation({
    description: 'Fetch position',
  })
  async getUserPosition() {
    return Object.values(UserPosition).map(v => ({ label: v, value: v }));
  }

  @Get('/contract')
  @UseGuards(TokenGuard)
  @ApiOperation({
    description: 'Fetch contracts',
  })
  async getUserContract() {
    return Object.values(UserContract).map(v => ({ label: v, value: v }));
  }

  @Get('/status')
  @UseGuards(TokenGuard)
  @ApiOperation({
    description: 'FETCH status',
  })
  async getUserStatus() {
    return Object.values(UserStatus).map(v => ({ label: v, value: v }));
  }

  @Patch('/reset/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async resetPassword(@Param('id') id: string,@CurrentUser() user: UserIdentity) {
    return await this.service.resetPassword(id,user);
  }

  @Get('/id-and-name-user')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ID_NAME_USERS)
  async getManyBaseIdAndName() {
    return await this.service.getManyBaseIdAndName();
  }

  @Post('/import/excel')
  @ApiConsumes('multipart/form-data')
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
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
    await this.service.importFileUser(userIdentity, file);
    return {
      success: true,
    };
  }

  @Post('/import/excel/collaborators')
  @ApiConsumes('multipart/form-data')
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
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
  async uploadFileCollaborators(
    @CurrentUser() userIdentity: UserIdentity,
    @UploadedFile() file: Express.Multer.File,
  ) {
    await this.service.startUploadFileCollaborators(file);
    return {
      success: true,
    };
  }


  @Get('/id-and-name-pm/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ID_NAME_USERS)
  async getPmByMember(@Param('id') id: string) {
    return await this.service.getPmByMember(id);
  }

  @Get('manager')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_ID_NAME_USERS)
  async getManyBaseManager() {
    return await this.service.getManyBaseManager();
  }

  @Get('download/excel/headcount')
  @UseGuards(TokenGuard)
  async download(@Res() res: Response) {
    return await this.service.downloadExcel(res);
  }

  @Get('download/excel/off-day')
  @UseGuards(TokenGuard)
  async downloadOffDay(@Res() res: Response) {
    return await this.service.downloadExcelOffDay(res);
  }

  @Get('off-today')
  @UseGuards(TokenGuard)
  async userOffTodays() {
    return await this.service.userOffTodays();
  }

  @Get('levels')
  @UseGuards(TokenGuard)
  async getLevel() {
    return UserLevels;
  }

  @Get('teams')
  @UseGuards(TokenGuard)
  async getTeam() {
    return UserTeams;
  }

  @Get('alert')
  @UseGuards(TokenGuard)
  async getAlertContract(){
    return await this.service.alertDateContract();
  }

  @Get('backup-off-days')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.RESET_OFF_DAY_AND_OFF_OT_DAY)
  async listBackupOffDay() {
    return await this.service.listBackupOffDay();
  }

  @Get('/day-user/:id')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async fetchDaysByUsers(@Param('id') id:string, @Query('date') date: string) {
    return await this.service.fetchDaysByUserIds(id,date);
  }

  @Get('/day-off-user/:id')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async fetchOffDaysByUsers(@Param('id') id:string, @Query('date') date: string) {
    return await this.service.fetchOffDaysByUserIds(id,date);
  }

  @Get('/user-contract')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
  async getListUserContract( @Query() params: any) {
    return await this.service.getUserContract(params);
  }

  @Post('reset-all-user-off-day')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.RESET_OFF_DAY_AND_OFF_OT_DAY)
  async resetAllUserOffDay(@CurrentUser() user: UserIdentity){
    await this.service.resetAllUserOffDay(user);
    return { success: true };
  }

  @Post('backup-all-user-off-day')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.RESET_OFF_DAY_AND_OFF_OT_DAY)
  async backupAllUserOffDay(
  @CurrentUser() user: UserIdentity,
  @Body() payload: BackupOffDayDto
  ){
    await this.service.backupAllUserOffDay(user, payload);
    return { success: true };
  }

  @Post('plus-off-day-all-user')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.RESET_OFF_DAY_AND_OFF_OT_DAY)
  async plusOffDayForUser(@CurrentUser() user: UserIdentity){
    await this.service.plusOffDayForUser(user);
    return { success: true };
  }

  @Patch('reset-user-off-day/:id')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.RESET_OFF_DAY_AND_OFF_OT_DAY)
  async resetUserOffDay(@CurrentUser() user: UserIdentity,@Param('id') id:string){
    await this.service.resetUserOffDay(id,user);
    return { success: true };
  }

  @Post('backup-user-off-day/:id')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.RESET_OFF_DAY_AND_OFF_OT_DAY)
  async backupUserOffDay(
  @CurrentUser() user: UserIdentity,
  @Body() payload: BackupOffDayDto,
  @Param('id') id:string
  ){
    await this.service.backupUserOffDay(id, user, payload);
    return { success: true };
  }

  @Post('reserve-user-off-day')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.RESET_OFF_DAY_AND_OFF_OT_DAY)
  async reserveOffDayForUser(
  @CurrentUser() user: UserIdentity,
  @Body() payload: ReserveOffDayDto,
  ){
    await this.service.reserveOffDayForUser( user, payload);
    return { success: true };
  }
  
  @Get('report/:id')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.VIEW_EMPLOYEE_REPORTS)
  async employeeReportByCompany(@Param('id') id: string,@Query() payload:UserReportRes){
    return await this.service.employeeReportsByCompany(id,payload);
  }

  @Get('reports/user-turn-over')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.VIEW_EMPLOYEE_REPORTS)
  async getUserTurnOverReport(){
    return await this.service.getUserTurnOverReport();
  }

  @Get('reports/user-in-department')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.VIEW_EMPLOYEE_REPORTS)
  async getUserInDepartmentReport(){
    return await this.service.getUserInDepartmentReport();
  }

  @Get('reports/turn-over-rate-user')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.VIEW_EMPLOYEE_REPORTS)
  async getTurnOverRateUserReport(){
    return await this.service.getTurnOverRateUserReport();
  }

  @Post('update-ban-at')
  @UseGuards(TokenGuard)
  async updateBanAtOfAllUser(){
    return await this.service.updateBanAtOfAllUser();
  }

  @Get('warning-update-info')
  @UseGuards(TokenGuard)
  async warningUpdateInfo(){
    return await this.service.warningUpdateInfo()
  }

  @Post('/import/excel/lever-user')
  @ApiConsumes('multipart/form-data')
  @CUseRoles(RolePerms.CREATE_UPDATE_USER)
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
  async uploadLeverUser(
    @CurrentUser() userIdentity: UserIdentity,
    @UploadedFile() file: Express.Multer.File,
  ) {
    await this.service.importLeverUser(userIdentity, file);
    return {
      success: true,
    };
  }

  @Get('/fig-username')
  async figUsername(){
    return await this.service.figUsername();
  }
}
