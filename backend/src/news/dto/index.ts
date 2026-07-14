import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateUpdateNewsDto {
  @ApiProperty({ required: true })
  @IsNotEmpty()
  @IsString()
  thumbnailImage?: string

  @ApiProperty({ required: true })
  @IsNotEmpty()
  @IsString()
  detailImage?: string;

  @ApiProperty({ required: true })
  @IsNotEmpty()
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  title?: string;

  @ApiProperty({})
  @IsString()
  content?: string;

  @ApiProperty({ default: new Date() })
  @IsNotEmpty()
  @IsDateString()
  displayStartDate?: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsDateString()
  displayEndDate?: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  status?: string;
}

