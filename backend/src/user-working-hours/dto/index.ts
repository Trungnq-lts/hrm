import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

export class CreateUserWorkingHourDto {
  @ApiProperty()
  userId?: string;

  @ApiProperty()
  startAt?: Date;

  @ApiProperty()
  endAt?: Date;

  @ApiProperty()
  startWorkingHour?: Date;

  @ApiProperty()
  endWorkingHour?: Date;
}

@Exclude()
export class UpdateUserWorkingHourDto {
  @ApiProperty()
  @Expose()
  userId?: string;

  @ApiProperty()
  @Expose()
  startAt?: Date;

  @ApiProperty()
  @Expose()
  endAt?: Date;

  @ApiProperty()
  @Expose()
  startWorkingHour?: Date;

  @ApiProperty()
  @Expose()
  endWorkingHour?: Date;
}
