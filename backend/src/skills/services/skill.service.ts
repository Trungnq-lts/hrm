import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { SkillEntity } from '@/entities/skill.entity';
import { EvaluateTypeEntity } from '@/entities/evaluate-type.entity';

@Injectable()
export class SkillService extends TypeOrmCrudService<SkillEntity> {
  constructor(
    @InjectRepository(SkillEntity)
    private repository: Repository<SkillEntity>,
    @InjectRepository(EvaluateTypeEntity)
    private etRepository: Repository<EvaluateTypeEntity>,
  ) {
    super(repository);
  }

  async delete(id: string) {
    await this.repo.softDelete({});
  }

}







