import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { ProjectEntity } from "./project.entity";
import { AllocationPlanEntity } from "./allcationsPlan.entity";

@Entity('version-plan')
export class VersionPlanEntity {
    @PrimaryGeneratedColumn('uuid')
    id?: string;

    @Column({ nullable: true, name: 'version' })
    version?: number;

    @Column({ nullable: true, name: 'status' })
    status?: string;

    @Column({ name: 'reason',nullable:true})
    reason?: string;

    @Column({
        name: 'project_id',
        nullable: false,
        length: 36,
    })
    projectId?: string;

    @ManyToOne(() => ProjectEntity, p => p.versionPlans)
    @JoinColumn({ name: 'project_id' })
    project?: ProjectEntity;

    @OneToMany(() => AllocationPlanEntity, allocationPlan => allocationPlan.version)
    allocationPlans?: AllocationPlanEntity[];

    @DeleteDateColumn({ name: 'deleted_at', nullable: true })
    deletedAt?: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt?: Date;

    @CreateDateColumn({ name: 'created_at' })
    createdAt?: Date;
}