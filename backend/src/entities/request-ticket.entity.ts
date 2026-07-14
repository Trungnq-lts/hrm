import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";
import { RequestTicketPivotEntity } from "./request-ticket-pivot.entity";

@Entity('request_ tickets')
export class RequestTicketEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'user_id',nullable: true })
  userId?: string;

  @ManyToOne(() => UserEntity, u => u.requestTickets)
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @Column({ nullable:true })
  type?: string;

  @Column({ nullable:true })
  status?: string;

  @Column({ name:'due_at',nullable: true, type: 'date' })
  dueAt?: Date;

  @Column({ nullable:true })
  description?: string;

  @Column({ 
    nullable:true,
    name:'license_plates',
    comment:'Biển số xe',
  })
  licensePlates?: string;

  @Column({ nullable:true })
  vehicle?: string;

  @Column({ nullable:true })
  model?: string;

  @Column({ nullable:true })
  color?: string;

  @Column({ nullable:true })
  note?: string;

  @Column({ name:'vehicle_registration_image',nullable: true, type: 'json' })
  vehicleRegistrationImage?: string;

  @Column({ name:'citizen_identification_image',nullable: true, type: 'json' })
  citizenIdentificationImage?: string;

  @OneToMany(() => RequestTicketPivotEntity, rq => rq.requestTicket)
  requestTicketPivot?: RequestTicketPivotEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
