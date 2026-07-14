import { Body, Controller, Get, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Crud, CrudAuth, CrudController, CrudRequest, Override, ParsedBody, ParsedRequest } from '@nestjsx/crud';
import { CurrentUser, TokenGuard } from '@Decorator/auth.decorator';
import { UserIdentity } from '@Decorator/auth.decorator';
import { UserEntity } from '@/entities/user.entity';
import { UserService } from './services/users.service';
import { UpdateMeDto } from './dto/update-me.dto';
import { UpdateMePasswordDto } from './dto/update-password.dto';
import { UserHistoryTypes } from '@Constant/user';

@Crud({
  model: {
    type: UserEntity,
  },
  routes: {
    only: ['getOneBase', 'updateOneBase'],
    getOneBase: {
      decorators: [UseGuards(TokenGuard)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard)],
      allowParamsOverride: true,
    },
  },
  dto: {
    update: UpdateMeDto,
  },
  params: {
    id: {
      type: 'uuid',
      primary: true,
      disabled: true,
    },
  },
  query: {
    exclude: ['password'],
  },
})
@CrudAuth({
  filter: (req: { user: UserIdentity }) => {
    const { user } = req;
    return {
      id: user?.sub || '',
    };
  },
})
@ApiBearerAuth()
@ApiTags('Me')
@Controller('me')
export class MeController {
  constructor(public service: UserService) { }
  get base(): CrudController<UserEntity> {
    return this;
  }

  @Override()
  @UseGuards(TokenGuard)
  async updateOne(@ParsedRequest() req: CrudRequest, @ParsedBody() payload: UpdateMeDto, @CurrentUser() userUpdate: UserIdentity) {
    const user = await this.base.getOneBase(req);
    await this.service.saveDataUserHistory(user, userUpdate, UserHistoryTypes.INFORMATION);
    return await this.service.updateOne(req, payload);
  }

  @Get('/permissions')
  @UseGuards(TokenGuard)
  async permissions(@CurrentUser() user: UserIdentity): Promise<string[]> {
    return await this.service.getPermissions(user?.sub);
  }

  @Patch('/password')
  @UseGuards(TokenGuard)
  async updatePassword(
    @CurrentUser() user: UserIdentity,
    @Body() payload: UpdateMePasswordDto,
  ): Promise<{ success: true }> {
    await this.service.updatePassword(user?.sub, payload, user);
    return { success: true };
  }

  @Get('/requests')
  @UseGuards(TokenGuard)
  async fetchRequestsByUser(@CurrentUser() user: UserIdentity) {
    return await this.service.fetchRequestByUserId(user);
  }

  @Get('/projects')
  @UseGuards(TokenGuard)
  async fetchProjectsByUser(@CurrentUser() user: UserIdentity) {
    return await this.service.fetchProjectByUserId(user);
  }

  @Get('/contract-history')
  @UseGuards(TokenGuard)
  async fetchContractHistoryByUser(@CurrentUser() user: UserIdentity) {
    return await this.service.fetchContractHistoryByUserId(user);
  }

  @Get('/days')
  @UseGuards(TokenGuard)
  async fetchDaysByUser(@CurrentUser() user: UserIdentity, @Query('date') date: string) {
    return await this.service.fetchDaysByUserId(user, date);
  }

  @Get('/off-days')
  @UseGuards(TokenGuard)
  async fetchOffDaysByUser(@CurrentUser() user: UserIdentity, @Query('date') date: string) {
    return await this.service.fetchOffDaysByUserId(user, date);
  }

  @Patch('/first-login')
  @UseGuards(TokenGuard)
  async updateFirstLogin(@CurrentUser() user: UserIdentity,) {
    await this.service.updateFirstLogin(user?.sub);
    return { success: true };
  }

  @Patch('/reset-off-day')
  @UseGuards(TokenGuard)
  async resetOffDay(@CurrentUser() user: UserIdentity,) {
    await this.service.resetUserOffDay(user?.sub, user);
    return { success: true };
  }

  @Get('/dashboard-project')
  @UseGuards(TokenGuard)
  async getDashboardProject(
    @CurrentUser() user :UserIdentity,
    @Query() params : any
  ){
    return await this.service.getDashboardProjects(user, params)
  }
}
