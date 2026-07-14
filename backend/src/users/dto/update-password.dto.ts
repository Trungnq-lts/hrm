import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { MinLength } from 'class-validator';

@Exclude()
export class UpdateMePasswordDto {
  @ApiProperty()
  @Expose()
  oldPassword?: string;

  @ApiProperty({
    required: true,
  })
  @Expose()
  @MinLength(8)
  newPassword?: string;
}
