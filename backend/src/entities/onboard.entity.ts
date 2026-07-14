import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Entity,
  Column,
} from 'typeorm';

@Entity('onboards')
export class OnboardEntity {

  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'candidate_id' })
  candidateId?: string;

  @Column({ nullable: true })
  status?: string;

  @Column({ nullable: true })
  probationary?: string;

  @CreateDateColumn({ name: 'start_at', nullable: true })
  startAt?: Date;

  @CreateDateColumn({ name: 'end_at', nullable: true })
  endAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;

}
