import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReasonController } from './reasons.controller';
import { ReasonService } from './services/reasons.service';
import { ReasonEntity } from '@/entities/reason.entity';
import { ReasonTypeEntity } from '@/entities/reason-type.entity';
import { InitReasonService } from './services/init-reasons.service';

@Module({
  imports: [TypeOrmModule.forFeature([ReasonEntity, ReasonTypeEntity])],
  controllers: [ReasonController],
  providers: [InitReasonService, ReasonService],
  exports: [ReasonService],
})
export class ReasonModule { }
