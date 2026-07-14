import { ApiProperty } from '@nestjs/swagger';
export class CreateDeviceDto {
  @ApiProperty({ required: false })
  deviceUID?: string;

  @ApiProperty({ required: true })
  deviceToken?: string;

  @ApiProperty({ required: false })
  deviceName?: string;

  @ApiProperty({ required: false })
  deviceModel?: string;

  @ApiProperty({ required: false })
  deviceVersion?: string;

  @ApiProperty({ required: false })
  pushBadge?: boolean;

  @ApiProperty({ required: false })
  pushAlert?: boolean;

  @ApiProperty({required: false})
  pushSound?: boolean;

}