import {
  Column, CreateDateColumn, DeleteDateColumn,
  Entity, PrimaryGeneratedColumn, UpdateDateColumn
} from 'typeorm';

@Entity('notifications_firebase')
export class NotificationFirebaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column()
  subject?: string;

  @Column()
  message?: string;

  @Column({ nullable: true })
  description?: string

  @Column({ nullable: true, name: 'link_to_news' })
  linkToNews?: string;

  @Column()
  type?: string;

  @Column()
  status?: string;

  @Column({ nullable: true, type: 'mediumtext' })
  topicName?: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}
