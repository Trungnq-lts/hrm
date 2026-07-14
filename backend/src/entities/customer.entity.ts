import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  Entity,
  Column,
} from 'typeorm';
import { ProjectEntity } from '@/entities/project.entity';
@Entity('customers')
export class CustomerEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true })
  name?: string;

  @Column({ nullable: true })
  company?: string;

  @Column({ nullable: true })
  code?: string;

  @OneToMany(() => ProjectEntity, m => m.customer)
  projects?: ProjectEntity[];
  
  @Column({
    name: 'market_id',
    nullable: true,
    length: 36,
  })
  marketId?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({
    name: 'deleted_at',
    nullable: true,
  })
  deletedAt?: Date;
}
