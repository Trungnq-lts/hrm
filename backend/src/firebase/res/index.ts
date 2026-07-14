import { ApiProperty } from '@nestjs/swagger';
export class GetNotificationParams {
    @ApiProperty()
    currentPage?:number

    @ApiProperty()
    pageSize?:number

    @ApiProperty({ required: false })
    subject?: string;

    @ApiProperty({ required: false })
    type?: string;

    @ApiProperty({ required: false })
    status?: string;
}

export class DeleteDeviceParam{
    @ApiProperty()
    deviceToken?:string;
}