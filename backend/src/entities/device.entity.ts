import {
  Column, CreateDateColumn, DeleteDateColumn,
  Entity, PrimaryGeneratedColumn
} from 'typeorm';

@Entity('devices')
export class DeviceEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'device_uid', nullable: true })
  deviceUID?: string;

  @Column({ name: 'device_token' })
  deviceToken?: string;

  @Column({ name: 'device_name', nullable: true })
  deviceName?: string;

  @Column({ name: 'device_model', nullable: true })
  deviceModel?: string;

  @Column({ name: 'device_version', nullable: true })
  deviceVersion?: string;

  @Column({ name: 'push_badge', nullable: true })
  pushBadge?: boolean;

  @Column({ name: 'push_alert', nullable: true })
  pushAlert?: boolean;

  @Column({ name: 'push_sound', nullable: true })
  pushSound?: boolean;

  @Column({ name: 'user_id' })
  userId: string;

  @Column({ name: 'is_active' })
  isActive: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt?: Date;
}
