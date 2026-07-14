import { MarketModule } from './market/market.module';
import { CacheModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import * as redisStore from 'cache-manager-redis-store';
import { RedisModule } from '@nestjs-modules/ioredis';
import { ScheduleModule } from '@nestjs/schedule';
import { ServeStaticModule } from '@nestjs/serve-static';
import { IsUnique } from '@Validator/unique';
import { BullModule } from '@nestjs/bull';
import { join } from 'path';

import { AuthModule } from './auth/auth.module';
import configuration from './common/config';
import { EModule } from './entities';
import { RoleModule } from './roles/roles.module';
import { UserModule } from './users/users.module';
import { IsNotExitsRoleConstraint } from './users/validator/check-role.validator';
import { RequestModule } from './requests/requests.module';
import { ProjectModule } from './projects/projects.module';
import { CustomerModule } from './customers/customers.module';
import { ReasonModule } from './reasons/reasons.module';
import { AllocationModule } from './allocations/allocations.module';
import { DepartmentModule } from './departments/department.module';
import { ConfigHolidayModule } from './config-holiday/config-holiday.module';
import { FilesModule } from './files/files.module';
import { JobsModule } from './schedules/jobs.module';
import { ContractModule } from './contract/contract.module';
import { ContractHistoryModule } from './type-employee/typeEmployee.module';
import { CompanyModule } from './companies/company.module';
import { TimekeepingModule } from './timekeeping/timekeepings.module';
import { CvModule } from './cvs/cv.module';
import { SkillModule } from './skills/skill.module';
import { NotificationModule } from './notification/notification.module';
import { JobRequestModule } from './job-requests/job-requests.module';
import { CandidateModule } from './candidates/candidate.module';
import { InterviewModule } from './interviews/interview.module';
import { RoundResultModule } from './round-results/round-results.module';
import { EvaluateModule } from './evaluates/evaluate.module';
import { EvaluateTypeModule } from './evalute-type/evaluate-type.module';
import { OfferModule } from './offers/offers.module';
import { EmailModule } from './email/email.module';
import { OnboardModule } from './onboards/onboards.module';
import { CalendarModule } from './calendars/calendar.module';
import { RoomModule } from './rooms/room.module';
import { TimekeepingErrorModule } from './timekeeping-errors/timekeeping-errors.module';
import { SaveContactsModule } from './save-contacts/save-contacts.module';
import { NewsModule } from './news/news.module';
import { FirebaseModule } from './firebase/firebase.module';
import { TicketModule } from './tickets/tickets.module';
import { RequestTicketModule } from './request-tickets/request-tickets.module';
import { TeamModule } from './teams/teams.module';
import { AllocationPlanModule } from './allocation-plans/allocationPlans.module';
import { RanksModule } from './ranks/rank.module';
import { ProjectHistoryModule } from './projects-history/projects-history.module';
import { UserWorkingHourModule } from './user-working-hours/user-working-hours.module';
import { BudgetPlanModule } from './budget-plans/budgetPlans.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      load: configuration,
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (c: ConfigService) => {
        const configDatabase = c.get<TypeOrmModuleOptions>('database');
        return {
          ...configDatabase,
          autoLoadEntities: true,
          entities: [join(__dirname, '**/**.entity{.ts,.js}')],
        } as TypeOrmModuleOptions;
      },
      inject: [ConfigService],
    }),
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (c: ConfigService) => {
        return {
          host: c.get<string>('redis.host'),
          port: c.get<number>('redis.port'),
          store: redisStore,
          ttl: 600,
          isGlobal: true,
        };
      },
      isGlobal: true,
      inject: [ConfigService],
    }),
    RedisModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (c: ConfigService) => ({
        config: {
          url: `redis://${c.get<string>('redis.host')}:${c.get<number>('redis.port')}`,
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (c: ConfigService) => {
        return {
          name: 'jobs',
          redis: {
            host: c.get<string>('redis.host'),
            port: c.get<number>('redis.port'),
          },
        };
      },
      inject: [ConfigService],
    }),
    ScheduleModule.forRoot(),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
    }),
    EModule,
    AuthModule,
    RoleModule,
    UserModule,
    ReasonModule,
    RequestModule,
    ProjectModule,
    ProjectHistoryModule,
    CustomerModule,
    AllocationModule,
    DepartmentModule,
    ContractModule,
    ContractHistoryModule,
    ConfigHolidayModule,
    FilesModule,
    JobsModule,
    CompanyModule,
    TimekeepingModule,
    CvModule,
    SkillModule,
    NotificationModule,
    JobRequestModule,
    CandidateModule,
    InterviewModule,
    RoundResultModule,
    EvaluateModule,
    EvaluateTypeModule,
    OfferModule,
    EmailModule,
    OnboardModule,
    CalendarModule,
    RoomModule,
    TimekeepingErrorModule,
    SaveContactsModule,
    NewsModule,
    MarketModule,
    TeamModule,
    FirebaseModule,
    TicketModule,
    RequestTicketModule,
    FirebaseModule,
    AllocationPlanModule,
    RanksModule,
    UserWorkingHourModule,
    BudgetPlanModule
  ],
  providers: [IsUnique, IsNotExitsRoleConstraint],
})
export class AppModule { }
