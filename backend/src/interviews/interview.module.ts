import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '@/entities/user.entity';
import { CvEntity } from '@/entities/cv.entity';
import { InterviewController } from './interview.controller';
import { InterviewService } from './services/interview.service';
import { InterviewEntity } from '@/entities/interview.entity';
import { EmailModule } from '@/email/email.module';
import { JobRequestEntity } from '@/entities/job-request.entity';

@Module({
  imports: [TypeOrmModule.forFeature([InterviewEntity, UserEntity, CvEntity, JobRequestEntity]), EmailModule],
  controllers: [InterviewController],
  providers: [InterviewService],
})
export class InterviewModule { }