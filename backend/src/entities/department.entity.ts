import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { CompanyEntity } from './company.entity';
import { ContractHistoryEntity } from './contractHistory.entity';
import { JobRequestEntity } from './job-request.entity';
import { ProjectEntity } from './project.entity';
import { UserEntity } from './user.entity';

@Entity('departments')
export class DepartmentEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true })
  name?: string;

  @Column({ nullable: true })
  code?: string;

  @OneToMany(() => UserEntity, u => u.department)
  users?: UserEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;

  @Column({ name: 'company_id', nullable: true, length: 36 })
  companyId?: string;

  @ManyToOne(() => CompanyEntity, (company) => company?.id)
  @JoinColumn({ name: 'company_id' })
  company?: CompanyEntity;

  @OneToMany(() => JobRequestEntity, u => u.department)
  jobRequests?: JobRequestEntity[];

  @OneToMany(() => ProjectEntity, u => u.department)
  projects?: ProjectEntity[];

  @OneToMany(() => ContractHistoryEntity, c => c.department)
  contractHistories?: ContractHistoryEntity[]
}
