import { ApiProperty } from '@nestjs/swagger';

export class CreateTeamDto {
  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  name?: string;

  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  title?: string;

  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  departmentId?: string;

}