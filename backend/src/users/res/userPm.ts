import { ApiProperty } from '@nestjs/swagger';

export class userPm {
  @ApiProperty()
  id: string;

  @ApiProperty()
  username: string;
}
