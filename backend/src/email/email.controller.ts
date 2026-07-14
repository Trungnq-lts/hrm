import { Body, Controller, Post, UseGuards, } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { RolePerms } from '@Constant/role';
import { CurrentUser, TokenGuard, UserIdentity } from '@Decorator/auth.decorator';
import { RolesGuard } from '@Decorator/roles.guard';
import { CUseRoles } from '@Decorator/user.role';
import { EmailService } from './services/email.services';

@ApiTags('email')
@Controller('email')
@ApiBearerAuth()
export class EmailController {
  constructor(public readonly service: EmailService) { }

  @Post('/send-mail')
  @UseGuards(TokenGuard, RolesGuard)
  @CUseRoles(RolePerms.GET_MY_REQUEST)
  async sendMail(
    @CurrentUser() user: UserIdentity,
    @Body() payload: any,
  ) {
    return await this.service.sendMail(payload);
  }
}
