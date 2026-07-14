import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeamController } from './teams.controller';
import { TeamServices } from './services/teams.services';
import { TeamEntity } from '@/entities/team.entity';
import { DepartmentEntity } from '@/entities/department.entity';
import { CompanyEntity } from '@/entities/company.entity';

@Module({
  imports: [TypeOrmModule.forFeature([TeamEntity, DepartmentEntity, CompanyEntity])],
  controllers: [TeamController],
  providers: [TeamServices],
})
export class TeamModule {}