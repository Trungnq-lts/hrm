import { ApiProperty } from '@nestjs/swagger';

export class CreateMarketDto {
  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  name?: string;

  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  code?: string;

}

