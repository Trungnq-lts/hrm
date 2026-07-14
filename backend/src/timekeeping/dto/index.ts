import { ApiProperty } from "@nestjsx/crud/lib/crud";

export class GetTimeKeepingDTO{
    @ApiProperty({ required: false })
    username?: string;
    @ApiProperty({require:false})
    company?:string;
    @ApiProperty({require:false})
    inAt?:Date;
    @ApiProperty({require:false})
    department?:string;
}
