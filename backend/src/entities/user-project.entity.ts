import { RoleInProject, UserProjectStatus } from '@Constant/project';
import { IsEmpty, IsString } from 'class-validator';
import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  JoinColumn,
  ManyToOne,
  Column,
  Entity,
} from 'typeorm';
import { ProjectEntity } from './project.entity';
import { UserEntity } from './user.entity';

@Entity('users_projects')
export class UserProjectEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({
    name: 'role_in_project',
    nullable: true,
    default: RoleInProject.MEMBER,
  })
  @IsString()
  @IsEmpty()
  roleInProject?: string;

  @Column({
    name:'status',
    nullable:true,
    default:UserProjectStatus.ACTIVE
  })
  @IsString()
  @IsEmpty()
  status?:string;

  @CreateDateColumn({ name: 'create_at' })
  createdAt?: Date;

  @UpdateDateColumn({
    name: 'updated_at',
  })
  updatedAt?: Date;

  @DeleteDateColumn({
    name: 'deleted_at',
  })
  deletedAt?: Date;

  @Column({ name: 'project_id' })
  @IsEmpty()
  @IsString()
  projectId: string;

  @Column({ name: 'user_id' })
  @IsEmpty()
  @IsString()
  userId: string;

  @ManyToOne(() => ProjectEntity, (project) => project.userProjects)
  @JoinColumn({ name: 'project_id' })
  project?: ProjectEntity;

  @ManyToOne(() => UserEntity, (user) => user.userProjects)
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;
}
