import { ApiProperty } from '@nestjs/swagger';

export class CreateInterviewDto {
  @ApiProperty({ default: new Date() })
  date?: Date;

  @ApiProperty({ required: false })
  address?: string;

  @ApiProperty({ required: false })
  type?: string;

  @ApiProperty({ required: false })
  link?: string;

  @ApiProperty({ required: false })
  cvId?: string;

  @ApiProperty({ required: false })
  jobRequestId?: string;

  @ApiProperty({ isArray: true })
  interviewer?: string[];
}

export class UserDto {
  id: string;
  username: string;
}

export class CV {
  id: string;
  code: string;
  email: string;
}

export class JobRequest {
  id: string;
  name: string;
  code: string;
  number: number;
}

export class ResponseInterviewDto {
  id: string;
  status: string;
  interviewers: UserDto[];
  date: Date;
  address: string;
  link: string;
  type: string;
  cv: CV;
  jobRequest: JobRequest;
  deleteAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export class UpdateInterviewDto {
  @ApiProperty({ default: new Date() })
  date?: Date;

  @ApiProperty({ required: false })
  address?: string;

  @ApiProperty({ required: false })
  type?: string;

  @ApiProperty({ required: false })
  link?: string;

  @ApiProperty({ isArray: true })
  interviewer?: string[];

  @ApiProperty({ required: false })
  status?: string;


}
