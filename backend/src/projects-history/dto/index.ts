import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class CreateProjectHistoryDto {
  @ApiProperty({ required: true })
  @IsUUID()
  @IsString()
  projectId?: string;

  @ApiProperty({ required: true })
  @IsUUID()
  @IsString()
  userId?: string;

  @ApiProperty({ required: true })
  type?: string;

  @ApiProperty({ required: true })
  data?: string;
}
