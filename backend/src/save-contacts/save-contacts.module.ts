import { Module } from "@nestjs/common";
import { SaveContactsController } from "./save-contacts.controller";

@Module({
  controllers: [SaveContactsController],
})

export class SaveContactsModule { }
