import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Entity,
  Column,
} from 'typeorm';


@Entity('news')
export class NewsEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'thumbnail_image', type: 'longtext' })
  thumbnailImage?: string

  @Column({ name: 'detail_image', type: 'longtext' })
  detailImage?: string;

  @Column({ name: 'title' })
  title?: string;

  @Column({ name: 'content', type: 'longtext' })
  content?: string;

  @Column({ name: 'author' })
  author?: string;

  @Column({ name: 'display_start_date' })
  displayStartDate?: Date;

  @Column({ name: 'display_end_date' })
  displayEndDate?: Date;

  @Column({ name: 'status' })
  status?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date
}
