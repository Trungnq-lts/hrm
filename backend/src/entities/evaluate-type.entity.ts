import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  Entity,
  Column,
} from 'typeorm';
import { EvaluateEntity } from './evaluate.entity';

@Entity('evaluate_types')
export class EvaluateTypeEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true })
  name?: string;

  @Column({ nullable: true })
  code?: string;

  @OneToMany(() => EvaluateEntity, evaluates => evaluates.evaluateType)
  evaluate?: EvaluateEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
