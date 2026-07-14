import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Entity,
  Column,
} from 'typeorm';

@Entity('offer')
export class OfferEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'candidate_id' })
  candidateId?: string;

  @Column({ nullable: true })
  salary?: number;

  @Column({ nullable: true })
  salaryProbation?: number;

  @Column({ nullable: true })
  packitYear?: number;

  @Column({ nullable: true })
  commit?: number;

  @Column({ nullable: true })
  special?: number;

  @Column({ nullable: true })
  status?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
