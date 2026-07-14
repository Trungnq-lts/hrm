import { ApiProperty } from '@nestjs/swagger';

export class TimekeepingError {
  @ApiProperty({ required: true })
  id?: string;
}

export class MultipleTimekeepingErrorDto {
  @ApiProperty({ isArray: true, type: TimekeepingError })
  listTimekeepingErrorId?: TimekeepingError[];
}
export class CreateRequestsTimeKeepingDto {
  @ApiProperty({ required: true })
  id?: string;
	@ApiProperty({required: true})
  enroll?:string;
  @ApiProperty({required:true})
  username?:string;
  @ApiProperty({required:true})
  time?:Date;
  @ApiProperty({required:true})
  reason?:string;
  @ApiProperty({required:true})
  type?:string;
  @ApiProperty({required:true})
  manager?:string
  @ApiProperty({required:true})
  companyId?: string;
  @ApiProperty({required:true})
  department?:string;
}

