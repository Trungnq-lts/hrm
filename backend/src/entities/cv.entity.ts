import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
  Entity,
  Column,
} from 'typeorm';
import { CvSkillEntity } from './cv-skill.entity';
import { CvUserEntity } from './cvs-users.entity';
import { CvHistoryEntity } from './cv-histories.entity';
import { CandidateEntity } from './candidate.entity';
import { InterviewEntity } from './interview.entity';

@Entity('cvs')
export class CvEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ nullable: true })
  code?: string;

  @Column({ unique: false, nullable: true })
  username: string;

  @Column({ nullable: true })
  email?: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ nullable: true })
  address?: string;

  @Column({ nullable: true })
  name?: string;

  @Column({ nullable: true })
  note?: string;

  @Column({ nullable: true })
  position?: string;

  @Column({ nullable: true })
  birth_day?: number;

  @Column({ nullable: true })
  birth_month?: number;

  @Column({ nullable: true })
  birth_year?: number;

  @Column({ nullable: true, type: 'date' })
  create_date?: Date;

  @Column({ nullable: true })
  income?: number;

  @Column({ nullable: true })
  experience?: number;

  @Column({ nullable: true })
  interviewed_date?: Date;

  @Column({ nullable: true, type: 'json' })
  cvs?: string;

  @Column({ nullable: true, type: 'json' })
  certificaties?: string;

  @Column({ nullable: true })
  level?: string;

  @Column({ nullable: true })
  origin?: string;

  @Column({ nullable: true })
  referral?: string;

  @Column({ nullable: true })
  job?: string;

  @Column({ nullable: true })
  importer?: string;

  @OneToMany(() => CvUserEntity, cvUser => cvUser.cv)
  cvUsers?: CvUserEntity[];

  @OneToMany(() => CvSkillEntity, cvSkill => cvSkill.cv)
  cvSkills?: CvUserEntity[];

  @OneToMany(() => CandidateEntity, candidate => candidate.cv)
  candidates?: CandidateEntity[];

  @OneToMany(() => CvHistoryEntity, cvHistory => cvHistory.cv)
  cvHistory?: CvHistoryEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;

  @Column({ nullable: true, name: 'link_contact' })
  linkContact?: string;

  @Column({ nullable: true, name: 'contact_date' })
  contactDate?: string;

  @Column({ nullable: true, name: 'link_cv' })
  linkCv?: string;

  @OneToMany(() => InterviewEntity, interview => interview.cv)
  interviews?: InterviewEntity[];

  @Column({ nullable: true })
  status?: string;
}
