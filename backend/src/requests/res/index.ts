import { ApiProperty } from '@nestjs/swagger';

export class CreateProjectRes {
  @ApiProperty({ required: true })
  title?: string;

  @ApiProperty()
  content?: string;

  @ApiProperty({ required: true })
  code?: string;

  @ApiProperty({ required: true })
  note?: string;

  @ApiProperty({ required: true })
  type?: string;

  @ApiProperty({ required: true })
  days?: number;

  @ApiProperty()
  status?: string;

  @ApiProperty()
  startAt?: Date;

  @ApiProperty()
  endAt?: Date;
}
