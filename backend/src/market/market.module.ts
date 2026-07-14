import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarketController } from './market.controller';
import { MarketServices } from './services/market.services';
import { MarketEntity } from '@/entities/market.entity';

@Module({
  imports: [TypeOrmModule.forFeature([MarketEntity])],
  controllers: [MarketController],
  providers: [MarketServices],
})
export class MarketModule {}
