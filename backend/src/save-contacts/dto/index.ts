import { ApiProperty } from '@nestjs/swagger';

export class ContactDto {
  @ApiProperty()
  name?: string;

  @ApiProperty()
  email?: string;

  @ApiProperty()
  company?: string;

  @ApiProperty()
  message?: string;
}

