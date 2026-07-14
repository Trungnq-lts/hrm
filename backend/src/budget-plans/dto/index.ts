import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateUpdateBudgetPlanDto {
    @ApiProperty({ required: false })
    id?: string;

    @ApiProperty({ required: true })
    @IsNotEmpty()
    @IsString()
    projectId?: string;


    @ApiProperty({ required: true })
    @IsNotEmpty()
    @IsNumber()
    effort?: number;


    @ApiProperty({ required: true})
    @IsNotEmpty()
    @IsDateString()
    time?: Date;

    @ApiProperty({ required: true })
    @IsNotEmpty()
    @IsNumber()
    version?: number;
}

