import { ApiProperty } from '@nestjs/swagger';
export class CreateTicketDto {
  @ApiProperty()
  userId?: string;

  @ApiProperty()
  code?: string;

  @ApiProperty()
  licensePlates?: string;

  @ApiProperty()
  description?: string;

  @ApiProperty()
  vehicle?: string;

  @ApiProperty()
  model?: string;

  @ApiProperty()
  color?: string;

  @ApiProperty()
  status?: string;

  @ApiProperty()
  citizenIdentificationImage?: string;

  @ApiProperty()
  vehicleRegistrationImage?: string;

}

export class UpdateTicketDto {
  @ApiProperty()
  userId?: string;

  @ApiProperty()
  code?: string;

  @ApiProperty()
  licensePlates?: string;

  @ApiProperty()
  description?: string;

  @ApiProperty()
  vehicle?: string;

  @ApiProperty()
  model?: string;

  @ApiProperty()
  color?: string;
  
  @ApiProperty()
  status?: string;

  @ApiProperty()
  citizenIdentificationImage?: string;

  @ApiProperty()
  vehicleRegistrationImage?: string;

}