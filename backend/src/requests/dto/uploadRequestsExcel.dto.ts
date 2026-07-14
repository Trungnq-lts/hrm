import { ApiProperty } from '@nestjs/swagger';
import { RequestTypes } from '@Constant/request';

export class uploadRequestsExcelTODO {
  @ApiProperty({ required: true })
  userId: string;

  @ApiProperty({ required: true })
  conformerId?: string;

  @ApiProperty({ required: false })
  projectId?: string;

  @ApiProperty({ required: true })
  reasonId?: string;

  @ApiProperty({ required: true })
  content?: string;

  @ApiProperty({ required: true })
  partialDay?: string;

  @ApiProperty({ required: true })
  days?: number;

  @ApiProperty({ required: true })
  title?: string;

  @ApiProperty({ enum: RequestTypes, enumName: 'RequestTypes' })
  type?: RequestTypes;

  @ApiProperty({ required: true })
  startAt?: Date;

  @ApiProperty({ required: true })
  endAt?: Date;

  @ApiProperty({ required: true })
  status?: string;

  @ApiProperty({ required: true })
  createdAt?: Date;
}
