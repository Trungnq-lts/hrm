import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  Entity,
  Column,
  JoinColumn,
} from 'typeorm';
import { EvaluateTypeEntity } from './evaluate-type.entity';
import { IsEmpty, IsString } from 'class-validator';
import { RoundResultEntity } from './round-result.entity';

@Entity('evaluates')
export class EvaluateEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'evaluate_type_id' })
  @IsEmpty()
  @IsString()
  evaluateTypeId: string;

  @ManyToOne(() => EvaluateTypeEntity, (evaluateType) => evaluateType.evaluate)
  @JoinColumn({ name: 'evaluate_type_id' })
  evaluateType?: EvaluateTypeEntity;

  @Column({ name: 'user_id' })
  userId: string;

  @ManyToOne(() => RoundResultEntity, (roundResult) => roundResult.evaluates)
  @JoinColumn({ name: 'round_result_id' })
  roundResult?: RoundResultEntity;

  @Column({ nullable: true })
  score: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
