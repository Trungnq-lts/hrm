import { RolePerms } from "@/common/constant/role";
import { TokenGuard } from "@/common/decorator/auth.decorator";
import { AllocationPlanEntity } from "@/entities/allcationsPlan.entity";
import { CUseRoles } from '@Decorator/user.role';
import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { CrudController, ParsedBody } from "@nestjsx/crud";
import { EntityManager, TransactionManager } from "typeorm";
import { CreateUpdateAllocationPlanDto } from "./dto";
import { AllocationPlanService } from "./services/allocationPlans.service";


@ApiTags('Allocation-Plans')
@Controller('allocation-plans')
@ApiBearerAuth()
export class AllocationPlanController {
  constructor(public readonly service: AllocationPlanService) { }
  get base(): CrudController<AllocationPlanEntity> {
    return this;
  }

  @Get()
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.GET_ALLOCATIONS)
  async getAllocationPlans(@Query('projectId') projectId?: string, @Query('versionId') versionId?: string) {
    return await this.service.getAllocationPlans(projectId, versionId);
  }

  @Post()
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.CREATE_ALLOCATION)
  async createOne(@Body() payload: CreateUpdateAllocationPlanDto) {
    return await this.service.createAllocationPlans(payload);
  }
  @Patch()
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.UPDATE_ALLOCATION)
  async updateOne(@Query('id') id: string, @Body() payload: CreateUpdateAllocationPlanDto) {
    return await this.service.updateAllocationPlans(id, payload);
  }
  @Delete()
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.DELETE_ALLOCATION)
  async deleteAllocationPlan(@Query('id') id: string) {
    return await this.service.deleteAllocation(id);
  }
  @Get('/versions')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.CREATE_ALLOCATION)
  async getVersions(@Query('projectId') projectId?: string) {
    return await this.service.getVersions(projectId);
  }

  @Delete('/versions')
  @UseGuards(TokenGuard)
  @CUseRoles(RolePerms.DELETE_ALLOCATION)
  async deleteVersion(@Query('versionId') versionId?: string) {
    return await this.service.deleteVersion(versionId);
  }

  @Post('/versions/:id/update-status')
  @CUseRoles(RolePerms.UPDATE_ALLOCATION)
  async changeStatus(@Query('status') status:string, @Param('id') id: string,@Body() payload?:any) {
    return await this.service.updateVersionStatus(id, status,payload);
  }

  @Get('/report')
  @CUseRoles(RolePerms.GET_PROJECT_PLAN)
  async reportPlan(@Query('projectId') projectId:string){
    return this.service.reportPlan(projectId);
  }
  @Get('/check-plan')
  @CUseRoles(RolePerms.UPDATE_ALLOCATION)
  async checkPlan(@Query('projectId') projectId:string){
    return this.service.checkPlanOfLastVersion(projectId)
  }

  @Get('/history')
  @CUseRoles(RolePerms.UPDATE_ALLOCATION)
  async getHistory(@Query('projectId') projectId:string){
    return this.service.getPlanHistory(projectId)
  }

  @Get('/dumpAllocationPlan')
  async dumpAllocation(){
    return await this.service.dumpAllocationToAllocationPlan();
  }
}
