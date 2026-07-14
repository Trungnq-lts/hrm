import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { DepartmentEntity } from "./department.entity";
@Entity('company')
export class CompanyEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ unique: true })
  code?: string;

  @Column()
  name?: string;

  @OneToMany(() => DepartmentEntity, department => department.company)
  departments?: DepartmentEntity[];

  @CreateDateColumn({ name: 'create_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
