import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SkillController } from './skill.controller';
import { SkillService } from './services/skill.service';
import { CvEntity } from '@/entities/cv.entity';
import { SkillEntity } from '@/entities/skill.entity';
import { EvaluateTypeEntity } from '@/entities/evaluate-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CvEntity,SkillEntity,EvaluateTypeEntity])],
  controllers: [SkillController],
  providers: [SkillService],
})
export class SkillModule {}
