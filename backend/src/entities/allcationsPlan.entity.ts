import { Column, Entity, JoinColumn, ManyToOne } from "typeorm";
import { AllocationEntity } from "./allocation.entity";
import { VersionPlanEntity } from "./versionPlan.entity";

@Entity('allocations-plan')
export class AllocationPlanEntity extends AllocationEntity{
    @Column({
        name: 'version_id',
        nullable: false,
        length: 36,
    })
    versionId?: string;

    @ManyToOne(() => VersionPlanEntity, p => p.allocationPlans)
    @JoinColumn({ name: 'version_id' })
    version?: VersionPlanEntity;
}