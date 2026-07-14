import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  ManyToOne,
  OneToMany,
  Entity,
  Column,
} from 'typeorm';

import { RequestEntity } from './request.entity';
import { CustomerEntity } from './customer.entity';
import { UserProjectEntity } from './user-project.entity';
import { AllocationEntity } from './allocation.entity';
import { ContractProject } from '@Constant/project';
import { JobRequestEntity } from './job-request.entity';
import { DepartmentEntity } from './department.entity';
import { VersionPlanEntity } from './versionPlan.entity';
import { BudgetPlanEntity } from './budgetPlan.entity';

@Entity('projects')
export class ProjectEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true })
  title?: string;

  @OneToMany(() => UserProjectEntity, userProject => userProject.project)
  userProjects?: UserProjectEntity[];

  @OneToMany(() => RequestEntity, m => m.project)
  requests?: RequestEntity[];

  @Column({ name: 'customer_id', nullable: true, length: 36 })
  customerId?: string;

  @Column({ name: 'department_id', nullable: true })
  departmentId?: string;

  @ManyToOne(() => DepartmentEntity, m => m.projects)
  @JoinColumn({ name: 'department_id' })
  department?: DepartmentEntity;

  @ManyToOne(() => CustomerEntity, m => m.projects)
  @JoinColumn({ name: 'customer_id' })
  customer?: CustomerEntity;

  @Column({ nullable: true })
  status?: string;

  @Column({ nullable: true })
  code?: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ nullable: true, name: 'start_at' })
  startAt?: Date;

  @Column({ nullable: true, name: 'end_at' })
  endAt?: Date;

  @Column({ type: 'double', default: 0 })
  billableEffort?: number;

  @Column({ type: 'double', default: 0 })
  estimationEffort?: number;

  @OneToMany(() => AllocationEntity, a => a.project)
  allocations?: AllocationEntity[];

  @Column({ default: ContractProject.T_AND_M })
  contract?: string;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @Column({ nullable: true })
  company?: string;

  @OneToMany(() => JobRequestEntity, jobRequest => jobRequest.project)
  jobRequests?: JobRequestEntity[];

  @OneToMany(() => VersionPlanEntity, versionPlan => versionPlan.project)
  versionPlans?: VersionPlanEntity[];

  @OneToMany(() => BudgetPlanEntity, budgetPlan => budgetPlan.project)
  budgetPlans?: BudgetPlanEntity[];
}
