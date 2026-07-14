import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobRequestEntity } from '@/entities/job-request.entity';
import { CandidateEntity } from '@/entities/candidate.entity';
import { CandidateService } from './service/candidate.service';
import { CandidateController } from './candidate.controller';
import { CvEntity } from '@/entities/cv.entity';
import { CvService } from '@/cvs/services/cv.service';
import { SkillEntity } from '@/entities/skill.entity';
import { CvHistoryEntity } from '@/entities/cv-histories.entity';
import { CvSkillEntity } from '@/entities/cv-skill.entity';
import { UserEntity } from '@/entities/user.entity';
import { FilesService } from '@/files/services/files.service';
import { FileEntity } from '@/entities/file.entity';
import { RoundResultEntity } from '@/entities/round-result.entity';

@Module({
  imports: [TypeOrmModule.forFeature([JobRequestEntity, RoundResultEntity, CandidateEntity, CvEntity, SkillEntity, CvHistoryEntity, CvSkillEntity, UserEntity, FileEntity])],
  controllers: [CandidateController],
  providers: [CandidateService, CvService, FilesService],
})
export class CandidateModule { }
