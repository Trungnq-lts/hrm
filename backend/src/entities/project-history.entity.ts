import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Entity,
  Column,
} from 'typeorm';

import { ProjectEntity } from './project.entity';

@Entity('projects_history')
export class ProjectHistoryEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'project_id', nullable: true })
  projectId?: string;

  @Column({ name: 'user_id', nullable: true, length: 36 })
  userId?: string;

  @Column({ nullable: true })
  type?: string;

  @Column({ nullable: true, type: 'longtext', comment: 'dữ liệu trước khi cập nhật' })
  data?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}
