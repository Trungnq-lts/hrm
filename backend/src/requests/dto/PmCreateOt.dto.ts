import { ApiProperty } from '@nestjs/swagger';
import { RequestTypes } from '@Constant/request';

export class UserId {
  @ApiProperty({ required: true })
  userId?: string;
}

export class PmCreateOtDto {
  @ApiProperty({ required: true })
  projectId?: string;

  @ApiProperty({ required: true })
  reasonId?: string;

  @ApiProperty({ required: true })
  content?: string;

  @ApiProperty({ required: true })
  partialDay?: string;

  @ApiProperty({ enum: RequestTypes, enumName: 'RequestTypes' })
  type?: RequestTypes;

  @ApiProperty({ default: new Date() })
  startAt?: Date;

  @ApiProperty({ required: true })
  endAt?: Date;

  @ApiProperty({ isArray: true, type: UserId })
  listUserOT?: UserId[];

  @ApiProperty({ required: true })
  conformerId?: string;
}
