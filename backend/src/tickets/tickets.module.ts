import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TicketEntity } from '@/entities/ticket.entity';
import { TicketController } from './tickets.controller';
import { TicketService } from './services/tickets.service';
import { RequestTicketEntity } from '@/entities/request-ticket.entity';
import { RequestTicketPivotEntity } from '@/entities/request-ticket-pivot.entity';
import { UserEntity } from '@/entities/user.entity';
import { ContractEntity } from '@/entities/contract.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TicketEntity,
      RequestTicketEntity,
      RequestTicketPivotEntity,
      UserEntity,
      ContractEntity
    ]),
  ],
  controllers: [TicketController],
  providers: [TicketService],
  exports: [TicketService],
})
export class TicketModule { }
