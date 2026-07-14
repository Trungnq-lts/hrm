import { ApiProperty } from '@nestjs/swagger';

export class CreateCalendarDto {
  @ApiProperty({ required: false })
  type?: string;

  @ApiProperty({ required: true, isArray: true })
  joiner?: string[];

  @ApiProperty({ required: true })
  title?: string;

  @ApiProperty({ required: false })
  priority?: string;

  @ApiProperty({ required: false })
  startAt?: Date;

  @ApiProperty({ required: false })
  endAt?: Date;

  @ApiProperty({ required: false })
  departmentId?: string;

  @ApiProperty({ required: false })
  userId?: string;

  @ApiProperty({ required: false })
  roomId?: string;

}