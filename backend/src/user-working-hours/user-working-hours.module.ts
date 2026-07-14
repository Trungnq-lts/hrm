import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserWorkingHourEntity } from '@/entities/user-working-hour.entity';
import { UserEntity } from '@/entities/user.entity';
import { UserWorkingHourController } from './user-working-hours.controller';
import { UserWorkingHourService } from './services/user-working-hours.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserWorkingHourEntity,UserEntity])],
  controllers: [UserWorkingHourController],
  providers: [UserWorkingHourService],
})
export class UserWorkingHourModule {}
