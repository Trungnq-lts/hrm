import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { UserIdentity } from '@Decorator/auth.decorator';
import { EvaluateEntity } from '@/entities/evaluate.entity';
import { CreateEvaluateDto } from '../dto';
import { RoundResultEntity } from '@/entities/round-result.entity';

@Injectable()
export class EvaluateService extends TypeOrmCrudService<EvaluateEntity> {
  constructor(
    @InjectRepository(EvaluateEntity)
    private repository: Repository<EvaluateEntity>,
    @InjectRepository(RoundResultEntity)
    private roundResultRepository: Repository<RoundResultEntity>,
  ) {
    super(repository);
  }

  async create(user: UserIdentity, payload: CreateEvaluateDto, roundResultId: string) {
    const evaluate = new EvaluateEntity();
    evaluate.roundResult = await this.roundResultRepository.findOne(roundResultId);
    evaluate.evaluateTypeId = payload.evaluateTypeId;
    evaluate.userId = user.sub;
    evaluate.score = payload.score;
    return await this.repo.save(evaluate);
  }

}
