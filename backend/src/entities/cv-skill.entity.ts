import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  Entity,
  Column,
  JoinColumn,
} from 'typeorm';
import { CvEntity } from './cv.entity';
import { SkillEntity } from './skill.entity';
import { IsEmpty, IsString } from 'class-validator';

@Entity('cv_skills')
export class CvSkillEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'cv_id' })
  @IsEmpty()
  @IsString()
  cvId: string;

  @Column({ name: 'skill_id' })
  @IsEmpty()
  @IsString()
  skillId: string;

  @ManyToOne(() => CvEntity, (cv) => cv.cvUsers)
  @JoinColumn({ name: 'cv_id' })
  cv?: CvEntity;

  @ManyToOne(() => SkillEntity, (skill) => skill.cvSkills)
  @JoinColumn({ name: 'skill_id' })
  skill?: SkillEntity;

  @Column({ nullable: true })
  code?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
