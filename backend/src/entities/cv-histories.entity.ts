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

@Entity('cv_histories')
export class CvHistoryEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true, type: 'longtext' })
  companyName?: string;

  @Column({ nullable: true })
  note?: string;

  @Column({ nullable: true, type: 'date' })
  startWorkDay?: Date;

  @Column({ nullable: true, type: 'date' })
  entryDate?: Date;

  @Column({ nullable: true })
  group?: string;

  @ManyToOne(() => CvEntity, cv => cv.cvHistory)
  @JoinColumn({ name: 'cv_id' })
  cv?: CvEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
