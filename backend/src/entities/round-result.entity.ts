import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  ManyToOne,
  Entity,
  Column,
  JoinColumn,
} from 'typeorm';
import { IsEmpty, IsString } from 'class-validator';
import { InterviewEntity } from './interview.entity';
import { EvaluateEntity } from './evaluate.entity';

@Entity('round_results')
export class RoundResultEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true })
  status?: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ nullable: true, name: 'user_id' })
  userId?: string;

  @Column({ name: 'interview_id', nullable: true })
  @IsEmpty()
  @IsString()
  interviewId: string;

  @ManyToOne(() => InterviewEntity, (interview) => interview.roundResults)
  @JoinColumn({ name: 'interview_id' })
  interview?: InterviewEntity;

  @OneToMany(() => EvaluateEntity, evaluate => evaluate.roundResult)
  evaluates?: EvaluateEntity[];

  @Column({ nullable: true, name: 'cv_id' })
  cvId?: string;

  @Column({ nullable: true, name: 'candidate_id' })
  candidateId?: string;

  @Column({ nullable: false })
  step?: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
