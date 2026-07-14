import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ReasonEntity } from '@/entities/reason.entity';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { ReasonTypeEntity } from '@/entities/reason-type.entity';

@Injectable()
export class ReasonService extends TypeOrmCrudService<ReasonEntity> {
  constructor(
    @InjectRepository(ReasonEntity)
    private repository: Repository<ReasonEntity>,
    @InjectRepository(ReasonTypeEntity)
    private reasonTypeRepository: Repository<ReasonTypeEntity>,
  ) {
    super(repository);
  }

  async delete(id: string) {
    await this.repo.softDelete({
      id: In([id]),
    });
  }
}
