import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectHistoryController } from './projects-history.controller';
import { ProjectHistoryService } from './services/projects-history.service';
import { ProjectHistoryEntity } from '@/entities/project-history.entity';
import { ProjectEntity } from '@/entities/project.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProjectHistoryEntity,
      ProjectEntity
    ]),
  ],
  controllers: [ProjectHistoryController],
  providers: [ProjectHistoryService],
  exports: [ProjectHistoryService],
})
export class ProjectHistoryModule { }
