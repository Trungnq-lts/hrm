import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";
import { TicketEntity } from "./ticket.entity";
import { RequestTicketEntity } from "./request-ticket.entity";

@Entity('request_ ticket_pivots')
export class RequestTicketPivotEntity {
  @PrimaryGeneratedColumn('uuid')
  id?: string;

  @Column({ name: 'user_id',nullable: true })
  userId?: string;

  @ManyToOne(() => UserEntity, u => u.requestTicketPivot)
  @JoinColumn({ name: 'user_id' })
  user?: UserEntity;

  @Column({ name: 'ticket_id',nullable: true })
  ticketId?: string;

  @ManyToOne(() => TicketEntity, u => u.requestTicketPivot)
  @JoinColumn({ name: 'ticket_id' })
  ticket?: TicketEntity;

  @Column({ name: 'request_ticket_id',nullable: true })
  requestTicketId?: string;

  @ManyToOne(() => RequestTicketEntity, u => u.requestTicketPivot)
  @JoinColumn({ name: 'request_ticket_id' })
  requestTicket?: RequestTicketEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt?: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt?: Date;
}
