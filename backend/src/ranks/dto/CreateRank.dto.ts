import { ApiProperty } from '@nestjs/swagger';

export class CreateRankDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  code: string;

  @ApiProperty()
  rate: number;
}
