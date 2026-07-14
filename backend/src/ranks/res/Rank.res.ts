import { ApiProperty } from '@nestjs/swagger';

export class RankRes {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  code: string;

  @ApiProperty()
  rate: number;
}
