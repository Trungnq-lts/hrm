import { ApiProperty } from '@nestjs/swagger';
import { RequestTypes } from '@Constant/request';
export class CreateRequestDto {
  @ApiProperty({ required: true })
  conformerId?: string;

  @ApiProperty({ required: true })
  projectId?: string;

  @ApiProperty({ required: true })
  reasonId?: string;

  @ApiProperty({ required: true })
  content?: string;

  @ApiProperty({ required: true })
  partialDay?: string;

  @ApiProperty()
  files?: any;

  @ApiProperty({ enum: RequestTypes, enumName: 'RequestTypes' })
  type?: RequestTypes;

  @ApiProperty({ default: new Date() })
  startAt?: Date;

  @ApiProperty({ required: true })
  endAt?: Date;
}

export class ApproveRequestDto {
  @ApiProperty({ required: true })
  note: string;
}
export class RejectRequestDto {
  @ApiProperty({ required: true })
  note: string;
}

export class RequestId {
  @ApiProperty({ required: true })
  id?: string;
}
export class ReviewRequestDto {
  @ApiProperty({ required: true })
  note: string;
  @ApiProperty({ isArray: true, type: RequestId })
  listRequestId?: RequestId[];
}
export class UpdateRequestDto {
  @ApiProperty({ required: true })
  conformerId?: string;

  @ApiProperty({ required: true })
  projectId?: string;

  @ApiProperty({ required: true })
  reasonId?: string;

  @ApiProperty({ required: true })
  content?: string;

  @ApiProperty({ required: true })
  partialDay?: string;

  @ApiProperty()
  files?: any;

  @ApiProperty({ default: new Date() })
  startAt?: Date;

  @ApiProperty({ required: true })
  endAt?: Date;
}

export class UpdateOTRequestDto {
  @ApiProperty()
  days?: number;

  @ApiProperty()
  noteEditDay?: string;
}
