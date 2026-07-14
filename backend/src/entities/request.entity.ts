import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  ManyToOne,
  Entity,
  Column,
} from 'typeorm';
import { ProjectEntity } from '@/entities/project.entity';
import { UserEntity } from '@/entities/user.entity';
import { ReasonEntity } from './reason.entity';

@Entity('requests')
export class RequestEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'user_id', nullable: true, length: 36 })
  userId?: string;

  @ManyToOne(() => UserEntity, r => r.requests)
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @Column({ name: 'conformer_id', nullable: true, length: 36 })
  conformerId?: string;

  @ManyToOne(() => UserEntity, r => r.requests)
  @JoinColumn({ name: 'conformer_id' })
  conformer?: UserEntity;

  @Column({ name: 'project_id', nullable: true, length: 36 })
  projectId?: string;

  @ManyToOne(() => ProjectEntity, r => r.requests)
  @JoinColumn({ name: 'project_id' })
  project?: ProjectEntity;

  @Column({ name: 'reason_id', nullable: true, length: 36 })
  reasonId?: string;

  @ManyToOne(() => ReasonEntity, r => r.requests)
  @JoinColumn({ name: 'reason_id' })
  reason?: ReasonEntity;

  @Column({ nullable: true })
  status?: string;

  @Column({ nullable: true })
  title?: string;

  @Column({ nullable: true })
  content?: string;

  @Column({ nullable: true })
  note?: string;

  @Column({ nullable: true, name:'note_edit_day' })
  noteEditDay?: string;

  @Column({ nullable: true })
  type?: string;

  @Column({ nullable: true, type: 'double' })
  hours?: number;

  @Column({ nullable: true, name: 'partial_day' })
  partialDay?: string;

  @Column({ type: 'double', default: 0 })
  days: number;

  @Column({ nullable: true, name: 'start_at' })
  startAt?: Date;

  @Column({ nullable: true, name: 'end_at' })
  endAt?: Date;

  @Column({ nullable: true, type: 'json' })
  files?: string;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;
}
