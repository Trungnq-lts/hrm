import {
  Column, CreateDateColumn, DeleteDateColumn,
  Entity, PrimaryGeneratedColumn, UpdateDateColumn
} from 'typeorm';

@Entity('devices_notifications_firebase')
export class DeviceNotificationFirebaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column()
  deviceId?: string;

  @Column()
  notificationFirebaseId?: string;

  @Column()
  status?: string;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}
