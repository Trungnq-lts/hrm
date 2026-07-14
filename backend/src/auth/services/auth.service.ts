import { Injectable } from '@nestjs/common';
import { InjectRedis, Redis } from '@nestjs-modules/ioredis';
import * as bcrypt from 'bcrypt';
import { InjectRepository } from '@nestjs/typeorm';
import { CBadRequestException } from '@Common/exception';
import { ErrorMessages } from '@Constant/error';
import { UserEntity } from '@/entities/user.entity';
import { Repository } from 'typeorm';
import { LoginDto } from '../dto/login.dto';
import { LoginRes } from '../res/token.res';
import { SessionService } from './session.service';
import { ProjectService } from '@/projects/services/projects.service';
import { users } from '../data/users';
import { UserError, UserRoles } from '@Constant/user';
import { Channels } from '@Constant/redis';
import { UserNotification } from '../dto/userNoti.dto';
import { EmailService } from '@/email/services/email.services';
import { EmailTypes } from '@Constant/email';

@Injectable()
export class AuthService {
  constructor(
    @InjectRedis() private readonly redis: Redis,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    private sessionService: SessionService,
    private projectService: ProjectService,
    private emailService: EmailService,
  ) {
    this.dumpUsers();
  }

  async login(payload: LoginDto, agent: string, ip: string): Promise<LoginRes> {
    const user = await this.userRepository.findOne({
      where: [{ username: payload?.username }, { email: payload?.username }],
      relations: ['role'],
    });

    if (!user || !user?.isActive) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_LOGIN, { from: UserError.IS_ACTIVE_OR_NOT_FOUND_USER });
    }

    if (!bcrypt.compareSync(payload?.password, user?.password)) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_LOGIN, { from: UserError.INVALID_PASSWORD });
    }
    if (user?.isFirstLogin) {
      const data = [{
        to: user?.email,
        type: EmailTypes.FIRST_LOGIN,
        data: {
          username: user?.username,
          fullname: user?.fullname
        }
      }]
      const success = await this.emailService.sendMail(data);
      if (success) 
      await this.userRepository.save({ id: user?.id, isFirstLogin: false })
    }

    await this.redis.publish(Channels.NOTIFICATION, JSON.stringify({ message: `${user?.username} welcome to back in system!`, username: user?.username, userId: user?.id }));

    return await this.sessionService.createTokenLogin(user, agent, ip);
  }

  async notification(user: UserNotification, payload?: any) {
    await this.redis.publish(Channels.NOTIFICATION, JSON.stringify({ message: `${user?.username} - Hello every one`, username: user?.username, userId: user?.id }));
  }

  async dumpUsers(id?: string) {
    const count = await this.userRepository.count();
    const data = users.map(v => ({ ...v, departmentId: '' }));
    if (count === 0) {
      await this.userRepository.insert(data);
    }
    const admin = await this.userRepository.findOne({
      where: { username: data.find(v => v?.username === 'admin')?.username },
    });
    const userMember = await this.userRepository.find({
      where: { roleId: UserRoles.MEMBER },
      take: 5,
    });
    await this.projectService.dumpProjects(admin, admin, userMember);
  }
}
