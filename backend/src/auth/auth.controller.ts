import { Controller, Post, Body, Req, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { AuthService } from './services/auth.service';
import { LoginDto } from './dto/login.dto';
import { LoginRes } from './res/token.res';
import { TokenGuard } from '@Decorator/auth.decorator';
import { UserNotification } from './dto/userNoti.dto';

@Controller('auth')
@ApiTags('Auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('login')
  @ApiOperation({
    description: 'Login with basic user',
  })
  async loginWithUser(@Body() payload: LoginDto, @Req() request: Request): Promise<LoginRes> {
    return await this.authService.login(payload, request.get('user-agent'), request.ip);
  }

  @Post('pub-message')
  @ApiOperation({ description: 'Send notification' })
  @UseGuards(TokenGuard)
  async notification(@Body() user: UserNotification): Promise<{ success: boolean; }> {
    await this.authService.notification(user);
    return { success: true };
  }

}
