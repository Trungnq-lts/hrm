import { ApiProperty } from '@nestjs/swagger';

export class CreateOnboardDto {
  @ApiProperty()
  candidateId: string;
}

export class UpdateOnboardDto {

  @ApiProperty()
  probationary?: string;

  @ApiProperty()
  startAt?: Date;

  @ApiProperty()
  endAt?: Date;

  @ApiProperty()
  status?: string;

}