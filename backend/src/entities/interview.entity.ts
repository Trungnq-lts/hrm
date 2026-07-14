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
import { CvEntity } from './cv.entity';
import { JobRequestEntity } from './job-request.entity';
import { RoundResultEntity } from './round-result.entity';

@Entity('interviews')
export class InterviewEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true })
  address?: string;

  @Column({ nullable: true })
  date?: Date;

  @Column({ nullable: true })
  link?: string;

  @Column({ nullable: true })
  type?: string;

  @Column({ nullable: true })
  status?: string;

  @Column({ nullable: true })
  interviewer?: string;

  @Column({ name: 'cv_id' })
  @IsEmpty()
  @IsString()
  cvId: string;

  @ManyToOne(() => CvEntity, (cv) => cv.interviews)
  @JoinColumn({ name: 'cv_id' })
  cv?: CvEntity;

  @Column({ name: 'job_requests_id' })
  @IsEmpty()
  @IsString()
  jobRequestId: string;

  @ManyToOne(() => JobRequestEntity, (jobRequest) => jobRequest.interviews)
  @JoinColumn({ name: 'job_requests_id' })
  jobRequest?: JobRequestEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;

  @OneToMany(() => RoundResultEntity, r => r.interview)
  roundResults?: RoundResultEntity[];
}
