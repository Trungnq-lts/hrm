import { BudgetPlanEntity } from "@/entities/budgetPlan.entity";
import { Body, Controller, Delete, Get, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CrudController } from "@nestjsx/crud";
import { BudgetPlanService } from "./services/budgetPlans.service";
import { TokenGuard } from "@/common/decorator/auth.decorator";
import { CreateUpdateBudgetPlanDto } from "./dto";
import { CUseRoles } from "@/common/decorator/user.role";
import { RolePerms } from "@/common/constant/role";


@ApiTags('Budget-Plans')
@Controller('budget-plans')
@ApiBearerAuth()
export class BudgetPlanController {
  constructor(public readonly service: BudgetPlanService) { }
  get base(): CrudController<BudgetPlanEntity> {
    return this;
  }

  @Get()
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.GET_BUDGET_PLAN)
  async getMany(@Query('projectId') projectID?: string) {
    return await this.service.getBudgetPlans(projectID);
  }

  @Patch()
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_BUDGET_PLAN)
  async updateOne(@Query('id') id: string, @Body() payload: CreateUpdateBudgetPlanDto) {
    return await this.service.update(id, payload);
  }

  @Delete()
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.DELETE_BUDGET_PLAN)
  async deleteOne(@Query('id') id: string) {
    return await this.service.delete(id);
  }

  @Post("/version")
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.CREATE_UPDATE_BUDGET_PLAN)
  async createVersion(@Query('projectId') projectId:string) {
    return await this.service.createNewVersion(projectId)
  }
}
