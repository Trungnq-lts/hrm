import { ApiProperty } from '@nestjs/swagger';

export class CreateOfferDto {
  @ApiProperty()
  salary?: number;

  @ApiProperty()
  salaryProbation?: number;

  @ApiProperty()
  packitYear?: number;

  @ApiProperty()
  commit?: number;

  @ApiProperty()
  special?: number;

  @ApiProperty()
  status?: string;

  @ApiProperty()
  candidateId?: string;
}

export class UpdateOfferDto {
  @ApiProperty()
  salary?: number;

  @ApiProperty()
  salaryProbation?: number;

  @ApiProperty()
  packitYear?: number;

  @ApiProperty()
  commit?: number;

  @ApiProperty()
  special?: number;

  @ApiProperty()
  status?: string;

  @ApiProperty()
  candidateId?: string;
}
