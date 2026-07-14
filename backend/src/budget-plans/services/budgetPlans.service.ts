import { BudgetPlanEntity } from "@/entities/budgetPlan.entity";
import { ProjectEntity } from "@/entities/project.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { TypeOrmCrudService } from "@nestjsx/crud-typeorm";
import { Equal, Repository } from "typeorm";
import { CreateUpdateBudgetPlanDto } from "../dto";
import { CBadRequestException } from "@/common/exception";
import { ErrorMessages } from "@/common/constant/error";
import { eachMonthOfInterval, format, startOfMonth } from "date-fns";
import { async } from "rxjs";

export class BudgetPlanService extends TypeOrmCrudService<BudgetPlanEntity> {
  constructor(
    @InjectRepository(BudgetPlanEntity)
    private budgetPlanRepository: Repository<BudgetPlanEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,

  ) {
    super(budgetPlanRepository);
  }

  async getLastVersion(projectId?:string){
    const lastBudget = await this.repo.findOne({where:{projectId}, order:{version:"DESC"}});
    return lastBudget?.version ?? 0
  }
  async getBudgetPlans(projectId?:string){
    const budgetPlans = await this.repo.find({where:{projectId},order:{version:"DESC"}});
    const project = await this.projectRepository.findOne({id:projectId})
    if(!project) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_PROJECT);
    const res:any[] = []
    for(const budgetPlan of budgetPlans){
      const key = format(budgetPlan.time,"MM/yyyy");
      const exist = res?.find(r=>r.version === budgetPlan?.version);
      if(!exist) res.push({[key]:budgetPlan,version:budgetPlan?.version,total:budgetPlan?.effort,isActive:budgetPlan?.isActive})
      else {
        exist[key] = budgetPlan
        exist.total += budgetPlan?.effort ?? 0
      }
    }
   return res
  }

  async createNewVersion(projectId?:string){
    const lastVersion = await this.getLastVersion(projectId);
    const project = await this.projectRepository.findOne({id:projectId});
    if(!project) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_PROJECT);

    const lastActiveBudgets = await this.repo.find({where:{isActive:true,projectId}});
    const updateBudgets = lastActiveBudgets?.map(lastActiveBudget=>({...lastActiveBudget,isActive:false}))
    await this.repo.save(updateBudgets);

    const timeLine = eachMonthOfInterval({start:project?.startAt,end:project?.endAt});
    const newBudget:BudgetPlanEntity[] = timeLine?.map(month=>{
      return{ effort:0, time:startOfMonth(month), version:lastVersion+1, projectId,isActive:true}
    })
    return await this.repo.save(newBudget);
  }
  async update(id: string, payload: CreateUpdateBudgetPlanDto) {
    const {  effort,projectId} = payload;
  
    const project = await this.projectRepository.findOne({ id: projectId });
    if (!project) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_PROJECT);

    const budgetPlan = await this.findOne({ id })
    if (!budgetPlan) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_BUDGET_PLAN)
    return await this.repo.update(id,{effort});
  }

  async delete(id: string) {
    const budgetPlan = await this.findOne({ id })
    if (!budgetPlan) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_BUDGET_PLAN)
    return await this.repo.delete(id);
  }
}