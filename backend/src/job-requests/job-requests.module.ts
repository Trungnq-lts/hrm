import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobRequestController } from './job-requests.controller';
import { JobRequestService } from './services/jobRequest.service';
import { ProjectEntity } from '@/entities/project.entity';
import { UserEntity } from '@/entities/user.entity';
import { SkillEntity } from '@/entities/skill.entity';
import { JobRequestEntity } from '@/entities/job-request.entity';
import { CandidateEntity } from '@/entities/candidate.entity';
import { DepartmentEntity } from '@/entities/department.entity';
import { NotificationModule } from '@/notification/notification.module';

@Module({
  imports: [TypeOrmModule.forFeature([JobRequestEntity,CandidateEntity,SkillEntity,ProjectEntity,UserEntity,DepartmentEntity]), NotificationModule],
  controllers: [JobRequestController],
  providers: [JobRequestService],
})
export class JobRequestModule {}