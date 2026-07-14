import { ApiProperty } from '@nestjs/swagger';

export class CreateConfigHolidayDto {
  @ApiProperty({ required: true })
  startAt?: Date;

  @ApiProperty({ required: true })
  endAt?: Date;

  @ApiProperty({ required: true })
  type?: string;

  @ApiProperty({ required: true })
  description?: string;
}
