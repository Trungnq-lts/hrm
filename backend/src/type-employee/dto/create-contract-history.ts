import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class CreateContractHistory {
  @ApiProperty()
  @Expose()
  userId?: string;

  @ApiProperty()
  @Expose()
  username?: string;

  @ApiProperty()
  @Expose()
  contractId?: string;

  @ApiProperty()
  @Expose()
  startAt?: Date;

  @ApiProperty()
  @Expose()
  endAt?: Date;

  @ApiProperty()
  @Expose()
  status?: string;

  @ApiProperty()
  @Expose()
  departmentId?: string;
}

@Exclude()
export class UpdateTypeEmployee {
  @ApiProperty()
  @Expose()
  userId?: string;

  @ApiProperty()
  @Expose()
  username?: string;

  @ApiProperty()
  @Expose()
  contractId?: string;

  @ApiProperty()
  @Expose()
  startAt?: Date;

  @ApiProperty()
  @Expose()
  endAt?: Date;

  @ApiProperty()
  @Expose()
  status?: string;

  @ApiProperty()
  @Expose()
  departmentId?: string;
}

@Exclude()
export class CreateTypeEmployee {
  @ApiProperty()
  @Expose()
  userId?: string;

  @ApiProperty()
  @Expose()
  username?: string;


  @ApiProperty()
  @Expose()
  contractId?: string;

  @ApiProperty()
  @Expose()
  startAt?: Date;

  @ApiProperty()
  @Expose()
  endAt?: Date;

  @ApiProperty()
  @Expose()
  status?: string;

  @ApiProperty()
  @Expose()
  departmentId?: string;
}

@Exclude()
export class ImportTypeEmployee {
  @ApiProperty()
  @Expose()
  userId?: string;

  @ApiProperty()
  @Expose()
  username?: string;

  @ApiProperty()
  @Expose()
  contractId?: string;

  @ApiProperty()
  @Expose()
  startAt?: Date;

  @ApiProperty()
  @Expose()
  endAt?: Date;

  @ApiProperty()
  @Expose()
  status?: string;

  @ApiProperty()
  @Expose()
  isPlusOffDay?: boolean;
}

@Exclude()
export class UpdateActiveContract {
  @ApiProperty()
  @Expose()
  isActive?: boolean;

  @ApiProperty()
  @Expose()
  userId?: string;
}
