import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsNotEmpty, IsNumber, IsString, Max, Min } from 'class-validator';

export class CreateAllocationDto {
  @ApiProperty({ required: true })
  @IsNotEmpty()
  @IsString()
  projectId?: string;

  @ApiProperty({ required: true })
  @IsNotEmpty()
  @IsString()
  userId?: string;

  @ApiProperty({ required: true })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Max(1)
  effort?: number;

  @ApiProperty({ default: new Date() })
  @IsNotEmpty()
  @IsDateString()
  startAt?: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  endAt?: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  billable?: boolean;
}

export class UpdateAllocationDto {
  @ApiProperty({ required: true })
  @IsNotEmpty()
  @IsString()
  projectId?: string;

  @ApiProperty({ required: true })
  @IsNotEmpty()
  @IsString()
  userId?: string;

  @ApiProperty({ required: true })
  @IsNotEmpty()
  @IsNumber()
  effort?: number;

  @ApiProperty({ default: new Date() })
  @IsNotEmpty()
  @IsDateString()
  startAt?: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  endAt?: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  billable?: boolean;
}
