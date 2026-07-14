import { RanksEntity } from '@/entities/rank.entity';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { In, Repository } from 'typeorm';
import { CreateRankDto } from '../dto/CreateRank.dto';
import { CBadRequestException, CNotFoundRequestException } from '@/common/exception';
import { ErrorMessages } from '@/common/constant/error';
import { UpdateRankDto } from '../dto/UpdateRankDto';
import { rankData } from '../data/rankData';
import { log } from 'console';

@Injectable()
export class RanksService extends TypeOrmCrudService<RanksEntity> {
  constructor(
    @InjectRepository(RanksEntity)
    private ranksRepository: Repository<RanksEntity>,
  ) {
    super(ranksRepository);
    this.dumRanks();
  }

  async createRank(payload: CreateRankDto) {
    const { name, code, rate } = payload;
    const rank = await this.ranksRepository.findOne({ code: code?.trim() });
    if (rank) throw new CBadRequestException(ErrorMessages.HAVE_RANK);
    if (!name || name === '') throw new CBadRequestException(ErrorMessages.RANK_NAME);
    if (rate < 0) throw new CBadRequestException(ErrorMessages.RANK_RATE);
    await this.ranksRepository.save({ name, code, rate });
  }

  async updateRank(id: string, payload: UpdateRankDto) {
    const { name, rate } = payload;
    const rank = await this.ranksRepository.findOne(id);
    if (!rank) throw new CBadRequestException(ErrorMessages.HAVE_NOT_RANK);
    if (!name || name === '') throw new CBadRequestException(ErrorMessages.RANK_NAME);
    if (rate < 0) throw new CBadRequestException(ErrorMessages.RANK_RATE);
    rank.name = name;
    rank.rate = rate;
    await this.ranksRepository.save(rank);
  }

  async getAll() {
    const data = await this.ranksRepository.find({
      order: {
        rate: 'ASC',
      },
    });
    return { data };
  }

  async dumRanks() {
    const count = await this.ranksRepository.count();
    if (count === 0) {
      await this.ranksRepository.insert(rankData);
    }
  }
}
