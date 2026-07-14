import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CvController } from './cv.controller';
import { CvService } from './services/cv.service';
import { UserEntity } from '@/entities/user.entity';
import { CvEntity } from '@/entities/cv.entity';
import { SkillEntity } from '@/entities/skill.entity';
import { EvaluateTypeEntity } from '@/entities/evaluate-type.entity';
import { CvSkillEntity } from '@/entities/cv-skill.entity';
import { CvHistoryEntity } from '@/entities/cv-histories.entity';
import { FilesService } from '@/files/services/files.service';
import { FileEntity } from '@/entities/file.entity';
import { EvaluateEntity } from '@/entities/evaluate.entity';
import { InterviewEntity } from '@/entities/interview.entity';
import { CandidateService } from '@/candidates/service/candidate.service';
import { CandidateEntity } from '@/entities/candidate.entity';
import { RoundResultEntity } from '@/entities/round-result.entity';
import { JobRequestEntity } from '@/entities/job-request.entity';


@Module({
  imports: [TypeOrmModule.forFeature([CvEntity, SkillEntity, RoundResultEntity, EvaluateEntity, UserEntity, CvSkillEntity, CvHistoryEntity, FileEntity, EvaluateTypeEntity, InterviewEntity, CandidateEntity,JobRequestEntity])],
  controllers: [CvController],
  providers: [CvService, FilesService, CandidateService],
})
export class CvModule { }
