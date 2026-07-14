import { Entity, Column, UpdateDateColumn, PrimaryGeneratedColumn, CreateDateColumn, DeleteDateColumn } from "typeorm";

@Entity('user_histories')
export class UserHistoryEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true, name: 'user_id', length: 36 })
  userId?: string;

  @Column({ nullable: true })
  username?: string;

  @Column({ nullable: true })
  type?: string;

  @Column({ nullable: true, type: 'longtext', comment: 'dữ liệu user trước khi cập nhật' })
  data?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}
