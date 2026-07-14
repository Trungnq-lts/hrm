import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class UpdateMeDto {
  @ApiProperty()
  @Expose()
  address?: string;

  @ApiProperty()
  @Expose()
  birthday?: Date;

  @ApiProperty()
  @Expose()
  fullname?: string;

  @ApiProperty()
  @Expose()
  phone?: string;
}
