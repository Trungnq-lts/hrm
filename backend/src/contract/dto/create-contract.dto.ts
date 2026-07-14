import { ApiProperty } from "@nestjs/swagger";
import { IsString, MaxLength, MinLength } from "class-validator";

export class CreateContractDto {
  @ApiProperty({ required: true })
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  name?: string;

  @ApiProperty({ required: true })
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  code?: string;

}
