import { AllocationPlanEntity } from "@/entities/allcationsPlan.entity";
import { ApiProperty } from "@nestjs/swagger";

export class GetAllocationPlansRes {
    @ApiProperty()
    version?: number;

    @ApiProperty()
    status?: string;

    @ApiProperty()
    userProject?: UserProject[]

    @ApiProperty()
    PMId?: string;
}

export class UserProject {
    @ApiProperty()
    id?: string;

    @ApiProperty()
    roleInProject?: string;

    @ApiProperty()
    userId?: string;

    @ApiProperty()
    projectId?: string;

    @ApiProperty()
    username?: string;

    @ApiProperty()
    allocations?: AllocationPlanEntity[]

}