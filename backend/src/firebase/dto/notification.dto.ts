import { ApiProperty } from '@nestjs/swagger';
export class CreateNotificationDto {
  @ApiProperty({ required: true })
  subject?: string;

  @ApiProperty({ required: true })
  message?: string;

  @ApiProperty({ required: false })
  description?:string

  @ApiProperty({ required: false })
  linkToNews?:string;

  @ApiProperty({ required: true })
  type?:string;

  @ApiProperty({ required: true })
  status?:string;

  @ApiProperty({ required: false })
  topicName?:string;

  @ApiProperty({ required: false })
  users:string[]
}