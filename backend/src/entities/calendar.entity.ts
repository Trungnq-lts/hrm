import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Entity,
  Column,
} from 'typeorm';

@Entity('calendars')
export class CalendarEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true })
  type?: string;

  @Column({ nullable: true })
  title?: string;

  @Column({ nullable: true, type: 'text' })
  joiner?: string;

  @Column({ nullable: true })
  priority: string;

  @CreateDateColumn({ name: 'start_at', nullable: true })
  startAt?: Date;

  @CreateDateColumn({ name: 'end_at', nullable: true })
  endAt?: Date;

  @Column({ nullable: true, name: 'department_id' })
  departmentId?: string;

  @Column({ nullable: true, name: 'user_id' })
  userId?: string;

  @Column({ nullable: true, name: 'room_id' })
  roomId?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
