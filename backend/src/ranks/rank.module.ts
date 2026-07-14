import { RanksEntity } from "@/entities/rank.entity";
import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RanksService } from "./services/ranks.service";
import { RankController } from "./ranks.controller";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RanksEntity
    ]),
  ],
  controllers: [RankController],
  providers: [RanksService],
})
export class RanksModule {}
