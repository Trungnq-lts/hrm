import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";
import { RequestTicketPivotEntity } from "./request-ticket-pivot.entity";
import { IsEmpty, IsString } from "class-validator";

@Entity('tickets')
export class TicketEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'user_id',nullable:true })
  @IsString()
  userId: string;
  
  @OneToOne(() => UserEntity, (user) => user.ticket) 
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @Column({ nullable:true })
  code?: string;

  @Column({ nullable: true })
  status?: string;

  @OneToMany(() => RequestTicketPivotEntity, rq => rq.ticket)
  requestTicketPivot?: RequestTicketPivotEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
