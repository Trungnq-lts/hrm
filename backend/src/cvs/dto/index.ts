import { ApiProperty } from '@nestjs/swagger';

export class WorkHistory {
  @ApiProperty({ required: false })
  companyName?: string;

  @ApiProperty()
  note?: string;

  @ApiProperty()
  group?: string;

  @ApiProperty({ required: false })
  startWorkDay?: Date;

  @ApiProperty({ required: false })
  entryDate?: Date;
}

export class CreateCvDto {
  @ApiProperty({ required: true })
  code?: string;

  @ApiProperty({ default: new Date() })
  create_date?: Date;

  @ApiProperty({ required: true })
  name?: string;

  @ApiProperty({ default: new Date() })
  birthday?: Date;

  @ApiProperty({ required: true })
  importer?: string;

  @ApiProperty({ required: false })
  address?: string;

  @ApiProperty({ required: false })
  birth_day?: number;

  @ApiProperty({ required: false })
  birth_month?: number;

  @ApiProperty({ required: false })
  birth_year?: number;

  @ApiProperty({ required: true })
  phone?: string;

  @ApiProperty({ required: true })
  email?: string;

  @ApiProperty({ required: true })
  position?: string;

  @ApiProperty({ required: true })
  job?: string;

  @ApiProperty({ required: true })
  level?: string;

  @ApiProperty({ isArray: true })
  skills?: string[];

  @ApiProperty({ required: true })
  origin?: string;

  @ApiProperty({ required: true })
  referral?: string;

  @ApiProperty({ required: true })
  note?: string;

  @ApiProperty({ isArray: true, type: WorkHistory })
  cvHistory?: WorkHistory[];

  @ApiProperty()
  cvs?: any;

  @ApiProperty()
  certificaties?: any;

  @ApiProperty({ isArray: true })
  evaluties?: string[];

  @ApiProperty({ required: false })
  linkContact?: string;

  @ApiProperty({ required: false })
  contactDate?: string;

  @ApiProperty({ required: false })
  linkCv?: string;

  @ApiProperty({ required: false })
  status?: string;
}
export class UpdateCvDto {
  @ApiProperty({ required: true })
  code?: string;

  @ApiProperty({ default: new Date() })
  create_date?: Date;

  @ApiProperty({ required: true })
  name?: string;

  @ApiProperty({ default: new Date() })
  birthday?: Date;

  @ApiProperty({ required: true })
  importer?: string;

  @ApiProperty({ required: true })
  phone?: string;

  @ApiProperty({ required: true })
  email?: string;

  @ApiProperty({ required: true })
  position?: string;

  @ApiProperty({ required: true })
  job?: string;

  @ApiProperty({ required: true })
  level?: string;

  @ApiProperty({ isArray: true })
  skills?: string[];

  @ApiProperty({ required: true })
  origin?: string;

  @ApiProperty({ required: true })
  referral?: string;

  @ApiProperty({ required: true })
  note?: string;

  @ApiProperty({ isArray: true, type: WorkHistory })
  cvHistory?: WorkHistory[];

  @ApiProperty()
  cvs?: any;

  @ApiProperty()
  certificaties?: any;

  @ApiProperty({ isArray: true })
  evaluties?: string[];

  @ApiProperty({ required: false })
  linkContact?: string;

  @ApiProperty({ required: false })
  contactDate?: string;

  @ApiProperty({ required: false })
  linkCv?: string;
}

