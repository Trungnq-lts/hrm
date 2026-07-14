import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  Entity,
  Column,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { DepartmentEntity } from './department.entity';
import { InterviewEntity } from './interview.entity';
import { CandidateEntity } from './candidate.entity';
import { ProjectEntity } from './project.entity';
import { UserEntity } from './user.entity';

@Entity('job_requests')
export class JobRequestEntity {

  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ unique: false })
  name: string;

  @Column({ nullable: true })
  code: string;

  @Column({ nullable: true })
  number: number;

  @Column({ nullable: true })
  title: string;

  @Column({ nullable: true })
  status: string;

  @Column({ nullable: true })
  level: string;

  @Column({ nullable: true })
  languages: string;

  @Column({ nullable: true, type: 'text' })
  interest: string;

  @Column({ nullable: true, type: 'text' })
  request: string;

  @Column({ nullable: true })
  commissions: number;

  @Column({ nullable: true })
  priority: string;

  @Column({ name: 'min_money', nullable: true })
  minMoney: number;

  @Column({ name: 'max_money', nullable: true })
  maxMoney: number;

  @Column({ name: 'job_description', type: 'text', nullable: true })
  jobDescription: string;

  @Column({ name: 'company_id', nullable: true })
  companyId?: string;

  @Column({ name: 'department_id', nullable: true })
  departmentId?: string;

  @ManyToOne(() => DepartmentEntity, d => d.jobRequests)
  @JoinColumn({ name: 'department_id' })
  department?: DepartmentEntity;

  @Column({ name: 'skill_id', nullable: true })
  skillId?: string;

  @Column({ name: 'project_id', nullable: true })
  projectId?: string;

  @ManyToOne(() => ProjectEntity, project => project.jobRequests)
  @JoinColumn({ name: 'project_id' })
  project?: ProjectEntity;

  @Column({ name: 'creator_id', nullable: true })
  userId?: string;

  @ManyToOne(() => UserEntity, d => d.jobRequests)
  @JoinColumn({ name: 'creator_id' })
  user?: UserEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;

  @OneToMany(() => CandidateEntity, candidate => candidate.jobRequests)
  candidates?: CandidateEntity[];

  @OneToMany(() => InterviewEntity, interviews => interviews.jobRequest)
  interviews?: InterviewEntity[];
}
