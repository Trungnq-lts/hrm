import { ApiProperty } from '@nestjs/swagger';

export class CreateEvaluateTypeDto {
  @ApiProperty({ required: true })
  name: string;

  @ApiProperty({ required: true })
  code: string;
}
