import { ApiProperty } from '@nestjs/swagger';
import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  ManyToOne,
  Column,
  Entity,
} from 'typeorm';
import { UserEntity } from './user.entity';

@Entity('job_imports')
export class JobImportEntity {
  @PrimaryGeneratedColumn('increment')
  @ApiProperty()
  id?: number;

  @Column({
    nullable: true,
  })
  name?: string;

  @Column({
    nullable: true,
  })
  filePath?: string;

  @Column({
    nullable: true,
  })
  type?: string;

  @Column({
    default: 0,
  })
  total?: number;

  @Column({
    name: 'error_count',
    default: 0,
  })
  errorCount?: number;

  @Column({
    name: 'success_count',
    default: 0,
  })
  successCount?: number;

  @Column({
    name: 'user_id',
    nullable: true,
  })
  userId?: string;

  @Column({
    type: 'text',
    default: '',
  })
  errorMessage?: string;

  @ManyToOne(() => UserEntity, r => r.jobs)
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @Column({
    name: 'status',
    nullable: true,
    default: 'importing',
  })
  status?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt?: Date;

  @DeleteDateColumn({
    name: 'deleted_at',
  })
  deletedAt?: Date;
}
