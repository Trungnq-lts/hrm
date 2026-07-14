import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { CrudController, Override, Crud } from '@nestjsx/crud';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { CreateOfferDto, UpdateOfferDto } from './dto';
import { OfferEntity } from '@/entities/offer.entity';
import { OfferService } from './services/offers.service';

@ApiTags('offers')
@Controller('offers')
@ApiBearerAuth()
@Crud({
  model: {
    type: OfferEntity,
  },
  routes: {
    only: ['getManyBase', 'getOneBase', 'createOneBase', 'updateOneBase'],
    getOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_OFFERS)],
    },
    getManyBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.GET_OFFERS)],
    },
    createOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_OFFER)],
    },
    updateOneBase: {
      decorators: [UseGuards(TokenGuard, RolesGuard), CUseRoles(RolePerms.CREATE_UPDATE_OFFER)],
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
    },
    alwaysPaginate: true,
  },
  dto: {
    create: CreateOfferDto,
    update: UpdateOfferDto,
  },
})
export class OfferController {
  constructor(public readonly service: OfferService) { }
  get base(): CrudController<OfferEntity> {
    return this;
  }

  @Get()
  @Override()
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_OFFERS)
  async getOffer() {
    return await this.service.getOffers();
  }

  @Get('/offer-evaluate/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_OFFERS)
  async getOfferEvaluate(
    @Param('id') id: string,
  ) {
    return await this.service.getOfferEvaluate(id);
  }

  @Get('/offer-detail/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_OFFERS)
  async getOfferDetail(
    @Param('id') id: string,
  ) {
    return await this.service.getOfferDetail(id);
  }

  @Post('/send-mail')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_OFFER)
  async sendMail(
    @CurrentUser() user: UserIdentity,
    @Body() payload: any,
  ) {
    return await this.service.sendMail(payload);
  }

  @Post('/update-status/:id')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_OFFER)
  async updateStatusOffer(
    @Param('id') id: string,
    @Body() payload: any,
    @CurrentUser() user: UserIdentity,
  ) {
    return await this.service.updateOfferStatus(id, payload, user);
  }
}
