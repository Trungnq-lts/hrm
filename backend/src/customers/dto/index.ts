import { ApiProperty } from '@nestjs/swagger';

export class CreateCustomerDto {
  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  name?: string;

  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  company?: string;

  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  code?: string;
}

export class UpdateCustomerDto {
  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  name?: string;

  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  company?: string;

  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  code?: string;
}

export class QueryParamsCustomerDto  {
  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  name?: string;

  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  company?: string;

  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  code?: string;

  @ApiProperty({
    maxLength: 255,
    minLength: 3,
  })
  marketId?: string;
}