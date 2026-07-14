import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { ApiProperty } from '@nestjs/swagger';

export class meContractHistory {
  @ApiProperty({ isArray: true, type: ContractHistoryEntity })
  data?: ContractHistoryEntity[];

  @ApiProperty()
  total: number;
}
