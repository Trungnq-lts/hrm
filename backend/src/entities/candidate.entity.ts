import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Entity,
  Column,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { CvEntity } from './cv.entity';
import { JobRequestEntity } from './job-request.entity';

@Entity('candidates')
export class CandidateEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'cv_id' })
  cvId?: string;

  @ManyToOne(() => CvEntity, (cv) => cv.candidates)
  @JoinColumn({ name: 'cv_id' })
  cv?: CvEntity;

  @Column({ name: 'job_requests_id' })
  jobRequestId?: string;

  @ManyToOne(() => JobRequestEntity, (jobRequests) => jobRequests.candidates)
  @JoinColumn({ name: 'job_requests_id' })
  jobRequests?: JobRequestEntity;

  @Column({ nullable: true })
  status?: string;

  @Column({ nullable: true })
  note?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
