import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Entity,
  Column,
} from 'typeorm';

@Entity('files')
export class FileEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true })
  name?: string;

  @Column({ nullable: true, name: 'org_name' })
  orgName?: string;

  @Column({
    nullable: true,
  })
  ext?: string;

  @Column({ nullable: true })
  type?: string;

  @Column({ nullable: true })
  mime?: string;

  @Column({ nullable: true })
  url?: string;

  @Column({ nullable: true })
  service?: string;

  @Column({ default: false })
  used?: boolean;

  @Column({
    nullable: true,
    name: 'user_id',
    length: 36,
  })
  userId?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({
    name: 'deleted_at',
    nullable: true,
  })
  deletedAt?: Date;
}
