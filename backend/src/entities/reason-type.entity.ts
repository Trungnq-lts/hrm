import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  Entity,
  Column,
} from 'typeorm';
import { ReasonEntity } from './reason.entity';

@Entity('reason_types')
export class ReasonTypeEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true })
  title?: string;

  @Column({ nullable: true })
  content?: string;

  @Column({ nullable: true })
  code?: string;

  @OneToMany(() => ReasonEntity, (m) => m?.reasonType)
  reasons?: ReasonEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({
    name: 'deleted_at',
    nullable: true,
  })
  deletedAt?: Date;
}
