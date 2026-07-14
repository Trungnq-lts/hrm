import { AllocationEntity } from '@/entities/allocation.entity';
import { ApiProperty } from '@nestjs/swagger';

export class meAllocation {
  @ApiProperty({ isArray: true, type: AllocationEntity })
  data?: AllocationEntity[];

  @ApiProperty()
  total?: number;

  @ApiProperty()
  page?: number;

  @ApiProperty()
  pageCount?: number;

  @ApiProperty()
  count?: number;
}
