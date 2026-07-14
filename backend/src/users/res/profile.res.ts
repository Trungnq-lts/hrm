import { ApiProperty } from '@nestjs/swagger';

export class ProfileRes {
  @ApiProperty()
  id: string;

  @ApiProperty()
  username: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  avatar?: string;

  @ApiProperty()
  permissions?: string[];
}
