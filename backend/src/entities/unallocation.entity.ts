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
import { UserEntity } from './user.entity';

@Entity('unallocations')
export class UnAllocationEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'user_id', nullable: true, length: 36 })
  userId?: string;

  @ManyToOne(() => UserEntity, r => r.unallocations)
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @Column({ default: 0 })
  month?: number;

  @Column({ default: 0 })
  year?: number;

  @CreateDateColumn({ name: 'create_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
