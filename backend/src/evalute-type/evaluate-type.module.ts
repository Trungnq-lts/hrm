import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EvaluateTypeEntity } from '@/entities/evaluate-type.entity';
import { EvaluateTypeController } from './evaluate-type.controller';
import { EvaluateTypeService } from './services/evaluate.service';

@Module({
  imports: [TypeOrmModule.forFeature([EvaluateTypeEntity])],
  controllers: [EvaluateTypeController],
  providers: [EvaluateTypeService],
})
export class EvaluateTypeModule {}