import { IsEmpty, IsString } from 'class-validator';
import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  ManyToOne,
  Column,
  Entity,
  OneToOne,
} from 'typeorm';
import { UserEntity } from './user.entity';

@Entity('user_working_hour')
export class UserWorkingHourEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;
  
  @Column({ name: 'user_id' })
  @IsEmpty()
  @IsString()
  userId: string;
  
  @ManyToOne(() => UserEntity, (user) => user.userWorkingHour) 
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @Column({ nullable: true, name: 'start_at', type:'date' })
  startAt?: Date;

  @Column({ nullable: true, name: 'end_at',type:'date' })
  endAt?: Date;

  @Column({
    name: 'start_working_hour',
    nullable: true,
    type:'time'
  })
  startWorkingHour?: Date;
  
  @Column({
    name: 'end_working_hour',
    nullable: true,
    type:'time'
  })
  endWorkingHour?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt?: Date;

  @DeleteDateColumn({
    name: 'deleted_at',
  })
  deletedAt?: Date;

}
