import { PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Entity, Column } from 'typeorm';

@Entity('time_keeping-errors')
export class TimekeepingErrorEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({
    name: 'enroll',
    default: 0,
    comment: 'is UserEnrollNumber in TimeKeeper',
    nullable: true
  })
  enroll?: number;

  @Column({ nullable: true })
  type?: string;
 
  @Column({ nullable: true })
  username?: string;
  @Column({ nullable: true })
  manager?: string;

  @Column({ nullable: true })
  time?: Date;

  @Column({ nullable: true })
  reason?: string;

  @Column({ name: 'leader_confirm', nullable: true })
  leaderConfirm?: string;
  
  @Column({ name: 'admin_confirm', nullable: true })
  adminConfirm?: string;

  @Column({ name: 'admin_note', nullable: true })
  adminNote?: string;

  @Column({ name: 'request_time', nullable: true })
  requestTime?: Date;

  @Column({ nullable: true })
  content?: string;

  @Column({ name: 'user_id', nullable: true })
  userId?: string;

  @Column({ name: 'manager_id', nullable: true })
  managerId?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}
