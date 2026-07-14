import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CvEntity } from '@/entities/cv.entity';
import { RoundResultEntity } from '@/entities/round-result.entity';
import { CandidateEntity } from '@/entities/candidate.entity';
import { EvaluateEntity } from '@/entities/evaluate.entity';
import { UserEntity } from '@/entities/user.entity';
import { OnboardController } from './onboards.controller';
import { OnboardService } from './services/onboards.service';
import { OnboardEntity } from '@/entities/onboard.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OnboardEntity,CvEntity,RoundResultEntity,CandidateEntity,EvaluateEntity,UserEntity])],
  controllers: [OnboardController],
  providers: [OnboardService],
})
export class OnboardModule {}
