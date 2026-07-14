import { Entity, Column, UpdateDateColumn, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn } from "typeorm";
import { ContractEntity } from "./contract.entity";
import { DepartmentEntity } from "./department.entity";
import { UserEntity } from "./user.entity";

@Entity('contract_histories')
export class ContractHistoryEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true, name: 'user_id', length: 36 })
  userId?: string;

  @ManyToOne(() => UserEntity, p => p.contractHistory)
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @Column({ nullable: true })
  username?: string;

  @Column({ nullable: true })
  status?: string;

  @Column({ nullable: true })
  contractId?: string;

    @ManyToOne(() => ContractEntity, c => c.contractHistories)
    contract?:ContractEntity

    @Column({ nullable: true, name: 'start_at' })
    startAt?: Date;

  @Column({ nullable: true, name: 'end_at' })
  endAt?: Date;

  @Column({ nullable: true, name: 'is_plus_off_day', default: false })
  isPlusOffDay?: boolean;

  @Column({ nullable: true, name: 'is_active', default: false })
  isActive?: boolean;

  @Column({ nullable: true, name: 'department_id' })
  departmentId?: string;

  @ManyToOne(() => DepartmentEntity, d => d.contractHistories)
  @JoinColumn({ name: 'department_id' })
  department?: DepartmentEntity

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;
}