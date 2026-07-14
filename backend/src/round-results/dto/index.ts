import { ApiProperty } from '@nestjs/swagger';

export class EvaluateDto {
  @ApiProperty()
  evaluateTypeId: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  score: number;
}

export class CreateResultsDto {
  @ApiProperty()
  status?: string;

  @ApiProperty()
  description?: string;

  @ApiProperty({ isArray: true })
  userId?: string[];

  @ApiProperty({ required: false })
  interview?: string;

  @ApiProperty({ required: true })
  cv?: string;

  @ApiProperty({ required: true })
  candidateId?: string;

  @ApiProperty({ isArray: true, type: EvaluateDto })
  evaluates: EvaluateDto[];
}

export class ResponseResultsDto {
  id: string;
  status: string;
  description: string;
  userId: string;
  evaluates: string
  createdAt: string;
  updatedAt: string;
}
