import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TimekeepingService } from './services/timekeepings.service';
import { TimekeepingController } from './timekeepings.controller';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { RequestEntity } from '@/entities/request.entity';
import { UserEntity } from '@/entities/user.entity';
import { CompanyEntity } from '@/entities/company.entity';
import { DepartmentEntity } from '@/entities/department.entity';

@Module({
  imports: [TypeOrmModule.forFeature(
    [TimeKeepingEntity,
     RequestEntity, 
     UserEntity,
     CompanyEntity,
     DepartmentEntity
    ])],
  controllers: [TimekeepingController],
  providers: [TimekeepingService],
  exports: [TimekeepingService],
})
export class TimekeepingModule { }
