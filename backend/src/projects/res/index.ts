import { ApiProperty } from '@nestjs/swagger';

export class CreateProjectWithPMRes {
  @ApiProperty({ required: true })
  userId?: string;

  @ApiProperty({ required: true })
  effort?: number;
}

export class CreateProjectRes {
  @ApiProperty({ required: true })
  customerId?: string;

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

  @ApiProperty({ type: CreateProjectWithPMRes })
  pm?: CreateProjectWithPMRes;

  @ApiProperty()
  estimationEffort?: number;

  @ApiProperty({ required: true })
  billableEffort?: number;
}

export class UpdateProjectWithPMRes {
  @ApiProperty({ required: true })
  userId?: string;

  @ApiProperty({ required: true })
  effort?: number;
}
export class UpdateProjectRes {
  @ApiProperty({ required: true })
  customerId?: string;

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

  @ApiProperty({ type: UpdateProjectWithPMRes })
  pm?: UpdateProjectWithPMRes;

  @ApiProperty()
  estimationEffort?: number;

  @ApiProperty({ required: true })
  billableEffort?: number;
}

export class AddMemberToProjectRes {
  @ApiProperty({ required: true })
  customerId?: string;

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

  @ApiProperty({ isArray: true, type: CreateProjectWithPMRes })
  usersProjects?: CreateProjectWithPMRes[];

  @ApiProperty()
  estimationEffort?: number;

  @ApiProperty({ required: true })
  billableEffort?: number;
}
