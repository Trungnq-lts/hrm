import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from '@/entities/user.entity';
import { CvEntity } from '@/entities/cv.entity';
import { EvaluateEntity } from '@/entities/evaluate.entity';
import { EvaluateController } from './evaluate.controller';
import { EvaluateService } from './services/evaluate.service';
import { RoundResultEntity } from '@/entities/round-result.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EvaluateEntity,UserEntity,CvEntity,RoundResultEntity])],
  controllers: [EvaluateController],
  providers: [EvaluateService],
})
export class EvaluateModule {}
