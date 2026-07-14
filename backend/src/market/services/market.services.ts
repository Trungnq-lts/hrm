import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { MarketEntity } from '@/entities/market.entity';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { CreateMarketDto } from '../dto';
import { markets } from '../data/market';
import { CBadRequestException } from '@/common/exception';

@Injectable()
export class MarketServices extends TypeOrmCrudService<MarketEntity> {
  constructor(
    @InjectRepository(MarketEntity)
    private repository: Repository<MarketEntity>,
  ) {
    super(repository);
    
  }

  async delete(id: string) {
    await this.repo.softDelete({
      id: In([id]),
    });
  }

  async createMarket(params: CreateMarketDto) {
    const { code, name } = params
    const market = await this.repo.findOne({ where: { code: code } })
    const newMarket = [];
    if (market) {
      throw new CBadRequestException('Market has already been same code')
    }
    newMarket.push({ name, code })
    return await this.repository.insert(newMarket)
  }

}
