import { ApiProperty } from '@nestjs/swagger';

export class UpdateRankDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  rate: number;
}
