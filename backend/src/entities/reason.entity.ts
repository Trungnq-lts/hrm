import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  OneToMany,
  ManyToOne,
  Entity,
  Column,
} from 'typeorm';
import { ReasonTypeEntity } from './reason-type.entity';
import { RequestEntity } from './request.entity';

@Entity('reasons')
export class ReasonEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true })
  title?: string;

  @Column({ nullable: true })
  content?: string;

  @Column({ nullable: true })
  code?: string;

  @OneToMany(() => RequestEntity, m => m.reason)
  requests?: RequestEntity[];

  @Column({ name: 'reason_type_id', nullable: true, length: 36 })
  reasonTypeId?: string;

  @ManyToOne(() => ReasonTypeEntity, m => m.reasons)
  @JoinColumn({ name: 'reason_type_id' })
  reasonType?: ReasonTypeEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}
