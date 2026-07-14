import { MarketEntity } from '@/entities/market.entity';

export enum MarketNames {
  VIET_NAM = 'VIET_NAM',
  KOREA = 'HAN_QUOC',
  JAPAN = 'NHAT_BAN',
  USA = 'MY',
  SINGAPORE = 'SINGAPORE',
  ENGLAND = 'ANH',
  FRANCE = 'PHAP',
  GERMANY = 'DUC'
}
export const markets: MarketEntity[] = [
  {
    name: MarketNames.VIET_NAM,
    code: MarketNames.VIET_NAM,
  },
  {
    name: MarketNames.KOREA,
    code: MarketNames.KOREA,
  },
  {
    name: MarketNames.JAPAN,
    code: MarketNames.JAPAN,
  },
  {
    name: MarketNames.USA,
    code: MarketNames.USA,
  },
  {
    name: MarketNames.SINGAPORE,
    code: MarketNames.SINGAPORE,
  },
  {
    name: MarketNames.ENGLAND,
    code: MarketNames.ENGLAND,
  },
  {
    name: MarketNames.GERMANY,
    code: MarketNames.GERMANY,
  },
];
