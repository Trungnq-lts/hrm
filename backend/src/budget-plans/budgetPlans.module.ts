import { AllocationPlanEntity } from '@/entities/allcationsPlan.entity';
import { AllocationEntity } from '@/entities/allocation.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BudgetPlanController } from './budgetPlans.controller';
import { BudgetPlanService } from './services/budgetPlans.service';
import { BudgetPlanEntity } from '@/entities/budgetPlan.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProjectEntity,
      BudgetPlanEntity,
      AllocationEntity,
      AllocationPlanEntity
    ]),
  ],
  controllers: [BudgetPlanController],
  providers: [BudgetPlanService],
})
export class BudgetPlanModule {}