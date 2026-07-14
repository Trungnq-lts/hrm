import { ApiProperty } from '@nestjs/swagger';
import { ProjectStatuses } from '@Constant/project';
import { IsString, IsUUID } from 'class-validator';

export class CreateProjectWithPMDto {
  @ApiProperty({ required: true })
  @IsUUID()
  @IsString()
  userId?: string;

  @ApiProperty({ required: true })
  effort?: number;
}
export class CreateProjectDto {
  @ApiProperty({ required: true })
  title?: string;

  @ApiProperty()
  description?: string;

  @ApiProperty({ required: true })
  @IsUUID()
  @IsString()
  customerId?: string;

  @ApiProperty({ default: ProjectStatuses.NOT_STARTED })
  status?: string;

  @ApiProperty({ required: true })
  code?: string;

  @ApiProperty({ default: new Date() })
  startAt?: Date;

  @ApiProperty()
  endAt?: Date;

  @ApiProperty({ type: CreateProjectWithPMDto })
  pm?: CreateProjectWithPMDto;

  @ApiProperty()
  estimationEffort?: number;

  @ApiProperty({ required: true })
  billableEffort?: number;

  @ApiProperty()
  contract?: string;

  @ApiProperty()
  company?: string;

  @ApiProperty()
  departmentId?: string;
}

export class PMAssignMemberToProjectDto {
  @ApiProperty({ required: true })
  @IsString()
  userId?: string;

  @ApiProperty({ required: true })
  effort?: number;
}

export class UpdateProjectDto {
  @ApiProperty({ required: true })
  title?: string;

  @ApiProperty()
  description?: string;

  @ApiProperty({ required: true })
  @IsUUID()
  @IsString()
  customerId?: string;

  @ApiProperty({ required: true })
  status?: string;

  @ApiProperty({ required: true })
  code?: string;

  @ApiProperty({ default: new Date() })
  startAt?: Date;

  @ApiProperty()
  endAt?: Date;

  @ApiProperty({ type: CreateProjectWithPMDto })
  pm?: CreateProjectWithPMDto;

  @ApiProperty()
  estimationEffort?: number;

  @ApiProperty({ required: true })
  billableEffort?: number;

  @ApiProperty()
  contract?: string;

  @ApiProperty()
  departmentId?: string;
}

export class UpdateProjectAddMemberDto {
  @ApiProperty({ required: true })
  title?: string;

  @ApiProperty({ required: true })
  status?: string;

  @ApiProperty()
  description?: string;

  @ApiProperty({ required: true })
  code?: string;

  @ApiProperty({ default: new Date() })
  startAt?: Date;

  @ApiProperty()
  endAt?: Date;

  @ApiProperty({ isArray: true, type: PMAssignMemberToProjectDto })
  usersProjects?: PMAssignMemberToProjectDto[];

  @ApiProperty()
  estimationEffort?: number;

  @ApiProperty({ required: true })
  billableEffort?: number;
}

export class GetMyProjectDTO{
  @ApiProperty({ required: false })
  startAt?: Date;

  @ApiProperty({ required: false })
  endAt?: Date;
}