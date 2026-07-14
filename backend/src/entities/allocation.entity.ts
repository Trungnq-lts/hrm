import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProjectEntity } from './project.entity';
import { UserEntity } from './user.entity';

@Entity('allocations')
export class AllocationEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({
    name: 'effort',
    nullable: true,
    type: 'double',
  })
  effort?: number;

  @Column({ nullable: true, name: 'start_at' })
  startAt?: Date;

  @Column({ nullable: true, name: 'end_at' })
  endAt?: Date;

  @Column({ nullable: true, name: 'billable' })
  billable?: boolean;

  @Column({
    name: 'project_id',
    nullable: false,
    length: 36,
  })
  projectId?: string;

  @ManyToOne(() => ProjectEntity, p => p.allocations)
  @JoinColumn({ name: 'project_id' })
  project?: ProjectEntity;

  @Column({
    name: 'user_id',
    nullable: false,
    length: 36,
  })
  userId?: string;

  @ManyToOne(() => UserEntity, u => u.allocations)
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}
