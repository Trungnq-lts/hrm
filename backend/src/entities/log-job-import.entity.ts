import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Column,
  Entity,
} from 'typeorm';

@Entity('log_job_imports')
export class LogJobImportEntity {
  @PrimaryGeneratedColumn('increment')
  id?: number;

  @Column({
    name: 'job_id',
    nullable: true,
  })
  jobId?: number;

  @Column({
    name: 'user_id',
    nullable: true,
    length: 36,
  })
  userId?: string;

  @Column({
    name: 'product_id',
    nullable: true,
  })
  productId?: number;

  @CreateDateColumn({ name: 'created_at' })
  createAt?: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt?: Date;

  @DeleteDateColumn({
    name: 'deleted_at',
  })
  deletedAt?: Date;
}
