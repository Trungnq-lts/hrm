import { ApiProperty } from '@nestjs/swagger';
export class BanUserDto {
  @ApiProperty({
    required: true,
  })
  isActive: boolean;

  @ApiProperty()
  banAt: string;

  @ApiProperty()
  note: string;
}
