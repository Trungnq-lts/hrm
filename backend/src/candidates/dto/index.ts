import { ApiProperty } from '@nestjs/swagger';

export class CreateCandidateDto {
  @ApiProperty({ required: false })
  status?: string;

  @ApiProperty({ required: true, isArray: true })
  cvIds?: string[];

  @ApiProperty({ required: true })
  jobRequestId?: string;

  @ApiProperty({ required: false })
  note?: string;
}