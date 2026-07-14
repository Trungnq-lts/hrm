import { Module } from "@nestjs/common";
import { HttpModule } from "@nestjs/axios";
import { EmailService } from "./services/email.services";
import { TypeOrmModule } from "@nestjs/typeorm";
import { OfferEntity } from "@/entities/offer.entity";
import { EmailController } from "./email.controller";

@Module({
  imports: [HttpModule, TypeOrmModule.forFeature([OfferEntity])],
  controllers: [EmailController],
  providers: [EmailService],
  exports: [EmailService]
})
export class EmailModule { }