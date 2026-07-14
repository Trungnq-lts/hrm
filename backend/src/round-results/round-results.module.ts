import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoundResultEntity } from '@/entities/round-result.entity';
import { RoundResultController } from './round-results.controller';
import { RoundResultService } from './services/roundResults.services';
import { InterviewEntity } from '@/entities/interview.entity';
import { UserEntity } from '@/entities/user.entity';
import { EvaluateService } from '@/evaluates/services/evaluate.service';
import { EvaluateEntity } from '@/entities/evaluate.entity';
import { CandidateService } from '@/candidates/service/candidate.service';
import { CvEntity } from '@/entities/cv.entity';
import { CandidateEntity } from '@/entities/candidate.entity';
import { CvService } from '@/cvs/services/cv.service';
import { SkillEntity } from '@/entities/skill.entity';
import { CvSkillEntity } from '@/entities/cv-skill.entity';
import { CvHistoryEntity } from '@/entities/cv-histories.entity';
import { FilesService } from '@/files/services/files.service';
import { FileEntity } from '@/entities/file.entity';
import { OfferEntity } from '@/entities/offer.entity';
import { JobRequestEntity } from '@/entities/job-request.entity';
import { EmailModule } from '@/email/email.module';

@Module({
  imports: [TypeOrmModule.forFeature([RoundResultEntity, FileEntity, InterviewEntity, UserEntity, EvaluateEntity, CvEntity, CandidateEntity, SkillEntity, CvSkillEntity, CvHistoryEntity, OfferEntity, JobRequestEntity]), EmailModule],
  controllers: [RoundResultController],
  providers: [RoundResultService, EvaluateService, CandidateService, CvService, FilesService],
})
export class RoundResultModule { }
