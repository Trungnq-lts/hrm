import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CvEntity } from '@/entities/cv.entity';
import { SkillEntity } from '@/entities/skill.entity';
import { CvHistoryEntity } from '@/entities/cv-histories.entity';
import { CvSkillEntity } from '@/entities/cv-skill.entity';
import { UserEntity } from '@/entities/user.entity';
import { FileEntity } from '@/entities/file.entity';
import { CalendarController } from './calendar.controller';
import { CalendarService } from './service/calendar.service';
import { CalendarEntity } from '@/entities/calendar.entity';
import { RoomEntity } from '@/entities/room.entity';
import { DepartmentEntity } from '@/entities/department.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CalendarEntity, RoomEntity, DepartmentEntity, CvEntity, SkillEntity, CvHistoryEntity, CvSkillEntity, UserEntity, FileEntity])],
  controllers: [CalendarController],
  providers: [CalendarService],
})
export class CalendarModule { }
