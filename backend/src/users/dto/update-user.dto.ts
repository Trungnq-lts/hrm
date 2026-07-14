import { ApiProperty } from '@nestjs/swagger';
import { IsNotExitsRole } from '../validator/check-role.validator';
import { Exclude, Expose } from 'class-transformer';
import { RoleEntity } from '@/entities/role.entity';
import { DepartmentEntity } from '@/entities/department.entity';
import { IsEmail } from 'class-validator';

@Exclude()
export class UpdateUserDto {
  @ApiProperty({
    required: true,
  })
  @Expose()
  @IsNotExitsRole()
  role: RoleEntity;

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

  @ApiProperty()
  @Expose()
  position?: string;

  @ApiProperty()
  @Expose()
  companyName?: string;

  @ApiProperty()
  @Expose()
  userId?: string;

  @ApiProperty()
  @Expose()
  gender?: string;

  @ApiProperty()
  @Expose()
  contract?: string;

  @ApiProperty()
  @Expose()
  startWorkDay?: Date;

  @ApiProperty()
  @Expose()
  departmentId?: string;

  @ApiProperty()
  @Expose()
  contractId?: string;

  @ApiProperty()
  @Expose()
  departments?: DepartmentEntity;

  @ApiProperty()
  @Expose()
  level?: string;

  @ApiProperty()
  @Expose()
  team?: string;

  @ApiProperty()
  @Expose()
  banAt?: Date;

  @ApiProperty()
  @Expose()
  entryDate?: Date;

  @ApiProperty()
  @Expose()
  flexibleTime?: boolean;

  @ApiProperty()
  @Expose()
  manager?: string;

  @ApiProperty({
    required: true,
  })
  @Expose()
  @IsEmail()
  email?: string;

  @ApiProperty()
  @Expose()
  standard?: string;

  @ApiProperty()
  @Expose()
  userInformation?: string;

  @ApiProperty()
  @Expose()
  startWorkingHour?: Date;

  @ApiProperty()
  @Expose()
  endWorkingHour?: Date;
}

export class BackupOffDayDto {
  @ApiProperty({ required: true })
  id?: string;

  @ApiProperty({ required: true })
  startAt?: Date;

  @ApiProperty({ required: true })
  endAt?: Date;
}

export class ReserveOffDayDto {
  @ApiProperty()
  id?: string;

  @ApiProperty()
  expiresDate?: string;

  @ApiProperty()
  typeReserveOffDay?: string;

  @ApiProperty()
  backupData?: BackupOffDayDto;

  @ApiProperty()
  listUserReserve?: string[];
}
