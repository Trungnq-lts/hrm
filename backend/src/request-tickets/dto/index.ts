import { ApiProperty } from '@nestjs/swagger';

export class TicketDto {

  @ApiProperty()
  id?: string;

  @ApiProperty()
  userId?: string;

  @ApiProperty()
  username?: string;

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
  vehicleRegistrationImage?: any;

  @ApiProperty()
  citizenIdentificationImage?: any;

  @ApiProperty()
  status?: string;
}

export class CreateRequestTicketDto {
  @ApiProperty()
  userId?: string;

  @ApiProperty()
  status?: string;

  @ApiProperty()
  type?: string;

  @ApiProperty()
  dueAt?: Date;

  @ApiProperty()
  description?: string;

  @ApiProperty()
  ticket?: TicketDto;

  @ApiProperty()
  licensePlates?: string;

  @ApiProperty()
  vehicle?: string;

  @ApiProperty()
  model?: string;

  @ApiProperty()
  color?: string;

  @ApiProperty()
  vehicleRegistrationImage?: any;

  @ApiProperty()
  citizenIdentificationImage?: any;

}

export class UpdateRequestTicketDto {
  @ApiProperty()
  userId?: string;

  @ApiProperty()
  status?: string;

  @ApiProperty()
  type?: string;

  @ApiProperty()
  dueAt?: Date;

  @ApiProperty()
  description?: string;

  @ApiProperty()
  ticket?: TicketDto;
}

export class ApproveRequestTicketDto {
  @ApiProperty()
  ticketId?: string;

  @ApiProperty()
  code?: string;
}

export class RejectRequestTicketDto {
  @ApiProperty({ required: true })
  note: string;
}