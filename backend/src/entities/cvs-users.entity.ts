import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  Entity,
  Column,
  JoinColumn,
} from 'typeorm';
import { CvEntity } from './cv.entity';
import { UserEntity } from './user.entity';
import { IsEmpty, IsString } from 'class-validator';

@Entity('cvs_users')
export class CvUserEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'cv_id' })
  @IsEmpty()
  @IsString()
  cvId: string;

  @Column({ name: 'user_id' })
  @IsEmpty()
  @IsString()
  userId: string;

  @ManyToOne(() => CvEntity, (cv) => cv.cvUsers)
  @JoinColumn({ name: 'cv_id' })
  cv?: CvEntity;

  @ManyToOne(() => UserEntity, (user) => user.cvUsers)
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @Column({ nullable: true })
  status?: string;

  @Column({ nullable: true })
  code?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
