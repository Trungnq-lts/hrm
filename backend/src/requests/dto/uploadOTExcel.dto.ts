import { ApiProperty } from '@nestjs/swagger';
import { RequestTypes } from '@Constant/request';

export class AdminCreateOT {
  @ApiProperty({ required: true })
  projectId?: string;

  @ApiProperty({ required: true })
  reasonId?: string;

  @ApiProperty({ required: true })
  content?: string;

  @ApiProperty({ required: true })
  hours?: number;

  @ApiProperty({ required: true })
  days?: number;

  @ApiProperty({ required: true })
  partialDay?: string;

  @ApiProperty({ enum: RequestTypes, enumName: 'RequestTypes' })
  type?: RequestTypes;

  @ApiProperty({ default: new Date() })
  startAt?: Date;

  @ApiProperty({ required: true })
  endAt?: Date;

  @ApiProperty({ required: true })
  userId?: string;

  @ApiProperty({ required: true })
  status?: string;

  @ApiProperty({ required: true })
  conformerId?: string;
}
