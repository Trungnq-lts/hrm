import { ApiProperty } from '@nestjs/swagger';

export class CreateEvaluateDto {
  @ApiProperty({ required: true })
  evaluateTypeId: string;

  @ApiProperty({ required: true })
  score: number;
}
