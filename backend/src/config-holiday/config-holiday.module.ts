import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigHolidayController } from './config-holiday.controller';
import { ConfigHolidayService } from './services/config-holiday.service';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ConfigHolidayEntity]),
  ],
  controllers: [ConfigHolidayController],
  providers: [ConfigHolidayService],
  exports: [ConfigHolidayService],
})
export class ConfigHolidayModule { }
