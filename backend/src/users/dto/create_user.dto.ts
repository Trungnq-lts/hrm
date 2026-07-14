import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';
import { RoleEntity } from '@/entities/role.entity';
import { IsNotExitsRole } from '../validator/check-role.validator';

export class CreateUserDto {
  @ApiProperty({
    required: true,
    nullable: true,
  })
  username: string;

  @ApiProperty({
    required: true,
  })
  @IsEmail()
  email?: string;

  @ApiProperty({
    required: true,
  })
  password: string;

  @ApiProperty({
    required: true,
  })
  @IsNotExitsRole()
  role: RoleEntity;

  @ApiProperty()
  userId?: string;

  @ApiProperty({ required: false })
  departmentId?: string;

  @ApiProperty({ required: false })
  contractId?: string;

  @ApiProperty()
  address?: string;

  @ApiProperty()
  birthday?: Date;

  @ApiProperty()
  fullname?: string;

  @ApiProperty()
  phone?: string;

  @ApiProperty()
  position?: string;

  @ApiProperty()
  startWorkDay?: Date;

  @ApiProperty()
  entryDate?: Date;

  @ApiProperty()
  agencyName?: string;

  @ApiProperty()
  gender?: string;

  @ApiProperty()
  level?: string;

  @ApiProperty()
  team?: string;

  @ApiProperty()
  offDays?: number;

  @ApiProperty()
  manager?: string;

  @ApiProperty({ required: false })
  contract?: string;

  @ApiProperty()
  isActive?: boolean;

  @ApiProperty()
  companyName?: string;

  @ApiProperty()
  flexibleTime?: boolean;

  @ApiProperty()
  standard?: string;

  @ApiProperty()
  userInformation?: string;

  @ApiProperty()
  startWorkingHour?: Date;

  @ApiProperty()
  endWorkingHour?: Date;
}
