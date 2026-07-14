import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { EvaluateTypeEntity } from '@/entities/evaluate-type.entity';
import { evaluateTypes } from '../data/evaluate-type';

@Injectable()
export class EvaluateTypeService extends TypeOrmCrudService<EvaluateTypeEntity> {
  constructor(
    @InjectRepository(EvaluateTypeEntity)
    private repository: Repository<EvaluateTypeEntity>,
  ) {
    super(repository);
    this.dumpEvaluateTypes();
  }

  async dumpEvaluateTypes() {
    const count = await this.repository.count();
    if (count == 0) {
      await this.repository.insert(evaluateTypes);
    }
  }

}
