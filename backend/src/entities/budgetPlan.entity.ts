import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ProjectEntity } from './project.entity';

@Entity('budget-plan')
export class BudgetPlanEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({
    name: 'effort',
    nullable: false,
    type: 'double',
    default: 0
  })
  effort?: number;

  @Column({ nullable: true, name: 'time' })
  time?: Date;

  @Column({ nullable: true, name: 'version' })
  version?: number;

  @Column({ nullable: false, name: 'isActive', default: false })
  isActive?: boolean;

  @Column({
    name: 'project_id',
    nullable: false,
    length: 36,
  })
  projectId?: string;

  @ManyToOne(() => ProjectEntity, p => p.budgetPlans)
  @JoinColumn({ name: 'project_id' })
  project?: ProjectEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}
