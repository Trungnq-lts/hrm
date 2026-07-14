import { ApiProperty } from '@nestjs/swagger';

export class JobHistory {
  @ApiProperty()
  number?: number;

  @ApiProperty()
  level?: string;

  @ApiProperty()
  commissions?: number;

  @ApiProperty()
  priority: string;

  @ApiProperty()
  minMoney: number;

  @ApiProperty()
  maxMoney: number;

  @ApiProperty()
  description: string;

  @ApiProperty()
  request: string;

  @ApiProperty()
  interest: string;

  @ApiProperty({ isArray: true })
  languages: string[];

  @ApiProperty({ isArray: true })
  skills: string[];
}

export class CreateJobRequestsDto {
  @ApiProperty({ required: false })
  code?: string;

  @ApiProperty({ required: false })
  name?: string;

  @ApiProperty({ required: true })
  title?: string;

  @ApiProperty()
  status?: string;

  @ApiProperty({ required: true })
  companyId?: string;

  @ApiProperty({ required: true })
  departmentId?: string;

  @ApiProperty({ required: true })
  projectId?: string;

  @ApiProperty({ required: true })
  userId?: string;

  @ApiProperty({ required: true })
  account?: string;

  @ApiProperty({ isArray: true, type: JobHistory })
  jobHistories?: JobHistory[];

  @ApiProperty({ required: false })
  vacancies?: string;
}

export class UpdateJobRequestsDto {
  @ApiProperty({ required: false })
  code?: string;

  @ApiProperty({ required: false })
  name?: string;

  @ApiProperty({ required: true })
  title?: string;

  @ApiProperty()
  status?: string;

  @ApiProperty({ required: true })
  companyId?: string;

  @ApiProperty({ required: true })
  departmentId?: string;

  @ApiProperty({ required: true })
  projectId?: string;

  @ApiProperty({ required: true })
  userId?: string;

  @ApiProperty({ required: true })
  account?: string;

  @ApiProperty({ isArray: true, type: JobHistory })
  jobHistories?: JobHistory[];

  @ApiProperty({ required: false })
  vacancies?: string;
}
