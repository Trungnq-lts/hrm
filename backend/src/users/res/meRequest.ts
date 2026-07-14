import { RequestEntity } from '@/entities/request.entity';
import { ApiProperty } from '@nestjs/swagger';

export class meRequest {
  @ApiProperty({ isArray: true, type: RequestEntity })
  requestEntity?: RequestEntity[];

  @ApiProperty()
  total: number;
}
