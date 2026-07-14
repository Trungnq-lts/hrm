import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Entity,
  Column,
} from 'typeorm';

@Entity('time_keepings')
export class TimeKeepingEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({
    name: 'enroll',
    default: 0,
    comment: 'is UserEnrollNumber in TimeKeeper',
    nullable: true
  })
  enroll?: number;

  @Column({ name: 'user_id', nullable: true })
  userId?: string;

  @Column({ nullable: true })
  username?: string;

  @Column({ name: 'in_at', nullable: true })
  inAt?: Date;

  @Column({ name: 'out_at', nullable: true })
  outAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}