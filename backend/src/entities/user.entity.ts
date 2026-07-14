import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Entity,
  Column,
  OneToOne,
} from 'typeorm';
import { JobImportEntity } from './job-import.entity';
import { RequestEntity } from './request.entity';
import { RoleEntity } from './role.entity';
import { UserProjectEntity } from './user-project.entity';
import { AllocationEntity } from './allocation.entity';
import { UnAllocationEntity } from './unallocation.entity';
import { ContractHistoryEntity } from './contractHistory.entity';
import { DepartmentEntity } from './department.entity';
import { CvUserEntity } from './cvs-users.entity';
import { JobRequestEntity } from './job-request.entity';
import { UserWorkingHourEntity } from './user-working-hour.entity';
import { TicketEntity } from './ticket.entity';
import { RequestTicketEntity } from './request-ticket.entity';
import { RequestTicketPivotEntity } from './request-ticket-pivot.entity';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email?: string;

  @Column({
    unique: false,
    nullable: true,
  })
  gender?: string;

  @Column({
    unique: false,
    nullable: true,
  })
  level?: string;

  @Column({
    unique: false,
    nullable: true,
  })
  team?: string;

  @Column({
    unique: false,
    nullable: true,
  })
  manager?: string;

  @Column({
    name: 'is_active',
    default: true,
  })
  isActive?: boolean;

  @Column()
  password: string;

  @Column({ name: 'role_id' })
  roleId?: number;

  @ManyToOne(() => RoleEntity, r => r.users)
  @JoinColumn({ name: 'role_id' })
  role?: RoleEntity;

  @Column({ name: 'user_id', nullable: true })
  userId?: string;

  @Column({ name: 'department_id', nullable: true })
  departmentId?: string;

  @ManyToOne(() => DepartmentEntity, d => d.users)
  @JoinColumn({ name: 'department_id' })
  department?: DepartmentEntity;

  @Column({ name: 'contract_id', nullable: true })
  contractId?: string;

  @ManyToOne(() => UserEntity, role => role.children)
  @JoinColumn({ name: 'user_id' })
  parent?: UserEntity;

  @OneToMany(() => UserEntity, role => role.parent)
  children?: UserEntity[];

  @OneToMany(() => ContractHistoryEntity, role => role.user)
  contractHistory?: ContractHistoryEntity[];

  @OneToMany(() => UserProjectEntity, userProject => userProject.user)
  userProjects?: UserProjectEntity[];

  @OneToMany(() => CvUserEntity, cvUser => cvUser.user)
  cvUsers?: CvUserEntity[];

  @OneToMany(() => AllocationEntity, a => a.user)
  allocations?: AllocationEntity[];

  @Column({ nullable: true })
  address?: string;

  @Column({ nullable: true, type: 'date' })
  birthday?: Date;

  @Column({
    name: 'off_days',
    type: 'double',
    default: 0,
    comment: 'annual leave',
  })
  offDays?: number;

  @Column({
    name: 'off_ot_days',
    type: 'double',
    default: 0,
    comment: 'compensation leave overtime',
  })
  offOtDays?: number;

  @Column({
    name: 'reserve_off_days',
    type: 'double',
    default: 0,
  })
  reserveOffDays?: number;

  @Column({
    name: 'reserve_off_ot_days',
    type: 'double',
    default: 0,
  })
  reserveOffOtDays?: number;

  @Column({ nullable: true, type: 'date' })
  startWorkDay?: Date;

  @Column({ nullable: true, name: 'ban_at', type: 'date' })
  banAt?: Date;

  @Column({ nullable: true, name: 'expires_at', type: 'date' })
  expiresAt?: Date;

  @Column({ nullable: true, type: 'date' })
  entryDate?: Date;

  @Column({ nullable: true })
  fullname?: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ nullable: true })
  note?: string;

  @Column({ nullable: true })
  position?: string;

  @OneToMany(() => RequestEntity, m => m.user)
  requests?: RequestEntity[];

  @OneToMany(() => JobImportEntity, m => m.user)
  jobs?: JobImportEntity[];

  @OneToMany(() => UnAllocationEntity, m => m?.user)
  unallocations?: UnAllocationEntity[];

  @Column({ name: 'enroll', default: 0 })
  enroll?: number;

  @Column({ name: 'is_first_login', default: true, })
  isFirstLogin?: boolean;

  @Column({ name: 'flexible_time', default: false, })
  flexibleTime?: boolean;

  @Column({
    name: 'standard',
    nullable: true,
    comment: 'Trình độ ( Ex:Fresher, Junior, Senior )',
  })
  standard?: string;

  @Column({
    name: 'user_information',
    type: 'text',
    default: '',
  })
  userInformation?: string;

  @OneToMany(() => UserWorkingHourEntity, (userWorkingHour) => userWorkingHour.user) 
  userWorkingHour?: UserWorkingHourEntity[];

  @OneToOne(() => TicketEntity, (t) => t.user)
  ticket?: TicketEntity;

  @OneToMany(() => RequestTicketEntity, t => t.user)
  requestTickets?: RequestTicketEntity[];

  @OneToMany(() => RequestTicketPivotEntity, t => t.user)
  requestTicketPivot?: RequestTicketPivotEntity[];

  @CreateDateColumn({ name: 'create_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;

  @OneToMany(() => JobRequestEntity, u => u.user)
  jobRequests?: JobRequestEntity[];
}
