import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Entity,
  Column,
} from 'typeorm';

@Entity('backup_off_days')
export class BackupOffDayEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'start_at', nullable: true })
  startAt?: Date;

  @Column({ name: 'end_at', nullable: true })
  endAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;

}
