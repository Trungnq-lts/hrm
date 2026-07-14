import { AllocationService } from "@/allocations/services/allocations.service";
import { AllocationPlansStatus } from "@/common/constant/allocationPlans";
import { ErrorMessages } from "@/common/constant/error";
import { RoleInProject, UserProjectStatus } from "@/common/constant/project";
import { CBadRequestException } from "@/common/exception";
import { getOverlapPeriodTime } from "@/common/util";
import { AllocationPlanEntity } from "@/entities/allcationsPlan.entity";
import { AllocationEntity } from "@/entities/allocation.entity";
import { ProjectEntity } from "@/entities/project.entity";
import { UserProjectEntity } from "@/entities/user-project.entity";
import { VersionPlanEntity } from "@/entities/versionPlan.entity";
import { Logger } from "@nestjs/common";
import { InjectEntityManager, InjectRepository } from "@nestjs/typeorm";
import { TypeOrmCrudService } from "@nestjsx/crud-typeorm";
import { add, differenceInBusinessDays, eachMonthOfInterval, endOfDay, endOfMonth, format, startOfDay, startOfMonth, sub } from "date-fns";
import { EntityManager, In, Not, Repository } from "typeorm";
import { CreateUpdateAllocationPlanDto } from "../dto";
import { RanksEntity } from "@/entities/rank.entity";
import { RequestEntity } from "@/entities/request.entity";
import { RequestStatuses, RequestTypes } from "@/common/constant/request";
import { ReasonTypeCodes } from "@/common/constant/reason-type";

export class AllocationPlanService extends TypeOrmCrudService<AllocationPlanEntity> {
  constructor(
    @InjectRepository(AllocationPlanEntity)
    private allocationPlanRepository: Repository<AllocationPlanEntity>,
    @InjectRepository(UserProjectEntity)
    private userProjectRepository: Repository<UserProjectEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
    @InjectRepository(AllocationEntity)
    private allocationRepository: Repository<AllocationEntity>,
    @InjectRepository(VersionPlanEntity)
    private versionPlanRepository: Repository<VersionPlanEntity>,
    @InjectRepository(RanksEntity)
    private rankRepository: Repository<RanksEntity>,
    @InjectRepository(RequestEntity)
    private requestRepository: Repository<RequestEntity>,
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
    private allocationService: AllocationService
  ) {
    super(allocationPlanRepository);
  }

  private readonly logger = new Logger(AllocationPlanService?.name);

  async _getPMId(projectId: string) {
    const userProject = await this.userProjectRepository.findOne({ where: { roleInProject: RoleInProject.PM, projectId } })
    return userProject?.userId
  }

  async getVersions(projectId: string) {
    return await this.versionPlanRepository.find({ where: { projectId }, order: { version: "ASC" } });
  }

  /** 
   * getAllocationPlan group by user
  */
  async getAllocationPlans(projectId: string, versionId?: string) {
    if (!projectId) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_PROJECT)
    }
    let currentVersion: VersionPlanEntity;
    if (!versionId) {
      currentVersion = await this.versionPlanRepository.findOne({ where: { projectId }, order: { version: 'DESC' } });
    }
    else {
      currentVersion = await this.versionPlanRepository.findOne({ where: { id: versionId }, order: { version: 'DESC' } });
    }
    const allocationPlans = await this.repo.find({
      relations: ["user"],
      where: {
        projectId,
        versionId: currentVersion?.id
      },
      order: {
        endAt: "DESC"
      }
    });
    const userProjects = await this.userProjectRepository.find({
      where: {
        projectId: projectId,
      },
      relations: ["user"],
      order: { status: 'ASC', roleInProject: "DESC" }
    })

    const versionsUserProject = userProjects.map(up => {
      return {
        userId: up.userId,
        projectId: up.projectId,
        username: up?.user?.username,
        id: up.id,
        roleInProject: up?.roleInProject,
        allocations: [] as AllocationEntity[],
        entryDate: up?.user?.entryDate,
        level: up?.user?.standard,
        status: up?.status,
        isEnable: up?.user?.isActive
      }
    });
    for (const allocation of allocationPlans) {
      const exist = versionsUserProject.find((r => r.userId == allocation.userId));
      if (!exist) {
        versionsUserProject.push({
          userId: allocation?.userId,
          projectId: allocation?.projectId,
          username: allocation?.user?.username,
          id: null,
          roleInProject: null,
          allocations: [{ ...allocation, user: null, project: null }],
          entryDate: allocation?.user?.entryDate,
          level: allocation?.user?.standard,
          status: UserProjectStatus.INACTIVE,
          isEnable: false
        })
      } else {
        exist?.allocations?.push({ ...allocation, user: null, project: null })
      }
    }

    return {
      ...currentVersion,
      allocations: versionsUserProject
    };
  }

  async deleteVersion(versionId: string) {
    try {
      const allocationPlans = await this.repo.find({
        where: {
          versionId
        },
      });
      const version = await this.versionPlanRepository.findOne({ id: versionId })

      if (!version) {
        throw new CBadRequestException(ErrorMessages.VERSION_NOT_FOUND);
      }

      const versionCount = await this.versionPlanRepository.count({ projectId: version?.projectId });
      if (versionCount === 1) {
        throw new CBadRequestException(ErrorMessages.CANNOT_DELETE_FIRST_VERSION);
      }
      if (version?.status == AllocationPlansStatus.ACTIVE || version?.status == AllocationPlansStatus.INACTIVE) {
        throw new CBadRequestException(ErrorMessages.CANNOT_DELETE_VERSION);
      }
      if (allocationPlans.length) await this.repo.delete(allocationPlans?.map(allocationPlan => allocationPlan?.id))
      await this.versionPlanRepository.delete(versionId)
      return { message: "delete success", status: true }
    }
    catch (err) {
      throw new CBadRequestException(err?.response?.msg);
    }
  }

  async deleteAllocation(id?: string) {
    const allocationPlan = await this.repo.findOne({ where: { id }, relations: ['version'] })
    if (!allocationPlan) {
      throw new CBadRequestException(ErrorMessages.ALLOCATION_PLAN_NOT_FOUND);
    }

    if (allocationPlan?.version?.status == AllocationPlansStatus.INACTIVE) {
      throw new CBadRequestException(ErrorMessages?.CANNOT_DELETE_ALLOCATION_PLAN);
    }
    await this.allocationService._validOverLapRequestOnDelete(allocationPlan);
    if (allocationPlan?.version?.status !== AllocationPlansStatus.ACTIVE) {
      allocationPlan.version.status = AllocationPlansStatus.DRAFT;
      await this.versionPlanRepository.save(allocationPlan.version);
      await this.repo.delete(id);
    }
    else {
      const { versionId, projectId } = allocationPlan
      const allocationsPlans = await this.repo.find({ versionId, id: Not(id) })
      const newVersion = await this.versionPlanRepository.save({ version: allocationPlan?.version?.version + 1, projectId: projectId, status: AllocationPlansStatus.DRAFT })
      const newAllocationPlan: AllocationPlanEntity[] = allocationsPlans?.map(allocationPlan => {
        return {
          billable: allocationPlan.billable,
          createdAt: allocationPlan.createdAt,
          effort: allocationPlan.effort,
          endAt: allocationPlan.endAt,
          projectId: allocationPlan.projectId,
          startAt: allocationPlan.startAt,
          userId: allocationPlan.userId,
          updatedAt: allocationPlan.updatedAt,
          versionId: newVersion.id
        }
      });
      return await this.repo.save(newAllocationPlan);
    }
    return { message: "delete success", status: true }
  }

  async cloneVersion(version: VersionPlanEntity, payload: CreateUpdateAllocationPlanDto, id?: string) {
    //clone allocation plan to new version
    let { userId, projectId, startAt, endAt, effort, billable, versionId } = payload;
    const allocationsPlans = await this.repo.find({ versionId, id: Not(id) })
    const newVersion = await this.versionPlanRepository.save({ version: version?.version + 1, projectId: projectId, status: AllocationPlansStatus.DRAFT })
    const newAllocationPlan: AllocationPlanEntity[] = allocationsPlans?.map(allocationPlan => {
      return {
        billable: allocationPlan.billable,
        createdAt: allocationPlan.createdAt,
        effort: allocationPlan.effort,
        endAt: allocationPlan.endAt,
        projectId: allocationPlan.projectId,
        startAt: allocationPlan.startAt,
        userId: allocationPlan.userId,
        updatedAt: allocationPlan.updatedAt,
        versionId: newVersion.id
      }
    });
    newAllocationPlan.push({ userId, projectId, startAt, endAt, effort, billable, versionId: newVersion?.id });
    return await this.repo.save(newAllocationPlan);
  }

  async createAllocationPlans(payload: CreateUpdateAllocationPlanDto) {
    try {
      let { userId, projectId, startAt, endAt, effort, billable, versionId } = payload;
      const version = await this.versionPlanRepository.findOne({ id: versionId })
      startAt = startOfDay(new Date(startAt));
      endAt = endOfDay(new Date(endAt))
      const allocations = await this.allocationRepository.find({ userId, projectId: Not(projectId) });
      const allocationsPlan = await this.repo.find({ versionId, userId })

      const project = await this.projectRepository.findOne({ where: { id: projectId } });
      if (!project) {
        throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_PROJECT);
      }
      await this.allocationService.__validOutsideTimeRangeOfProject({ projectId, startAt, endAt });
      await this.allocationService.__validOverlapAllocation([...allocations, ...allocationsPlan], { startAt, endAt, effort, userId });

      if (version?.status !== AllocationPlansStatus.ACTIVE) {
        version.status = AllocationPlansStatus.DRAFT;
        await this.versionPlanRepository.save(version);
        return await this.repo.save({ userId, projectId, startAt, endAt, effort, billable, versionId });
      } else {
        return await this.cloneVersion(version, payload, "");
      }

    } catch (e) {
      throw new CBadRequestException(e?.response?.msg || ErrorMessages.CAN_NOT_CREATE_ALLOCATION, e?.response?.data?.length > 0 ? e?.response?.data : []);
    }
  }

  async updateAllocationPlans(id: string, payload: CreateUpdateAllocationPlanDto) {
    try {
      const allocationPlans = await this.repo.findOne({ where: { id } })
      if (!allocationPlans) {
        throw new CBadRequestException(ErrorMessages.ALLOCATION_PLAN_NOT_FOUND);
      }
      let { userId, projectId, startAt, endAt, effort, billable, versionId } = payload;
      const version = await this.versionPlanRepository.findOne({ id: versionId })
      startAt = startOfDay(new Date(startAt));
      endAt = endOfDay(new Date(endAt))
      await this.allocationService._validOverLapRequestOnUpdate(id, startAt, endAt)
      const allocations = await this.allocationRepository.find({ userId, projectId: Not(projectId) });
      const allocationsPlan = await this.repo.find({ versionId, userId, id: Not(id) })

      const project = await this.projectRepository.findOne({ where: { id: projectId } });
      if (!project) {
        throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_PROJECT);
      }
      await this.allocationService.__validOutsideTimeRangeOfProject({ projectId, startAt, endAt });
      await this.allocationService.__validOverlapAllocation([...allocations, ...allocationsPlan], { startAt, endAt, effort, userId });
      if (version?.status !== AllocationPlansStatus.ACTIVE) {
        version.status = AllocationPlansStatus.DRAFT;
        await this.versionPlanRepository.save(version);
        return await this.repo.save({ userId, projectId, startAt, endAt, effort, billable, versionId, id });
      }
      else {
        //clone allocation plan to new version
        return await this.cloneVersion(version, payload, id);
      }
    } catch (e) {
      throw new CBadRequestException(e?.response?.msg || ErrorMessages.CAN_NOT_UPDATE_ALLOCATION, e?.response?.data?.length > 0 ? e?.response?.data : []);
    }
  }

  async updateVersionStatus(id: string, status: string, payload?: any) {
    const versionPlan = await this.versionPlanRepository.findOne({ id });

    if (!versionPlan) {
      throw new CBadRequestException(ErrorMessages.VERSION_NOT_FOUND);
    }

    if (status === AllocationPlansStatus.ACTIVE) {
      await this._handleActiveVersion(versionPlan);
    }
    if(payload){
      versionPlan.reason = payload?.reason;
    }
    versionPlan.status = status;
    return await this.versionPlanRepository.save(versionPlan)
  }

  async _handleActiveVersion(versionPlan: VersionPlanEntity) {
    await this.entityManager.transaction(async (manager) => {
      const projectId = versionPlan?.projectId;
      //update current active version
      const currentACtiveVersion = await this.versionPlanRepository.findOne({ projectId: projectId, status: AllocationPlansStatus.ACTIVE });
      const allocationPlans = await this.repo.find({ versionId: versionPlan.id })
      const userIds: string[] = []
      const newAllocations = allocationPlans?.map((allocationPlan) => {
        const { billable, createdAt, effort, endAt, projectId, startAt, updatedAt, userId, } = allocationPlan;
        userIds.push(userId)
        return { billable, createdAt, effort, endAt:endOfDay(endAt), projectId,startAt:startOfDay(startAt),updatedAt, userId, }
      })
      const allocations = await this.allocationRepository.find({ userId: In(userIds), projectId: Not(projectId) });
      if (currentACtiveVersion) {
        currentACtiveVersion.status = AllocationPlansStatus.INACTIVE;
        await manager.save(VersionPlanEntity, currentACtiveVersion)
      }
      for (const newAllocation of newAllocations) {
        const allcationsOfUser = allocations?.filter(allocation => allocation.userId === newAllocation.userId);
        await this.allocationService.__validOverlapAllocation(allcationsOfUser, newAllocation)
      }
      await manager.delete(AllocationEntity, { projectId })
      await manager.save(AllocationEntity, newAllocations)
    })

  }
  _getRate(ranks: RanksEntity[], level: string,) {
    return ranks?.find(rank => rank.name === level)?.rate ?? 0
  }
  async reportPlanInVersion(project: ProjectEntity, version: VersionPlanEntity) {
    const allocationPlanGroupByUsers = await this.getAllocationPlans(project?.id, version?.id)
    const timeLineOfProject = eachMonthOfInterval({ start: project?.startAt, end: project?.endAt });
    const ranks = await this.rankRepository.find({});
    const requests = await this.requestRepository?.find({ where: { projectId: project?.id, status: RequestStatuses.APPROVED }, relations: ['reason'] });
    return allocationPlanGroupByUsers?.allocations?.map(allocationPlanGroupByUser => {
      const requestOfUser = requests?.filter(request => request?.userId === allocationPlanGroupByUser?.userId)
      const allocateInMoth: any = {};
      let totalMM: number = 0;
      let totalMMByRate = 0;
      //ot and leave of user by man/month
      let totalOt = 0;
      let totalLeave = 0;
      const rate = this._getRate(ranks, allocationPlanGroupByUser?.level)
      timeLineOfProject?.forEach(time => {
        const startDate = startOfMonth(time);
        const endDate = endOfMonth(time);
        const month = `${format(time, "MM/yyyy")}`;
        const totalDays = differenceInBusinessDays(add(endDate, { days: 1 }), startDate);
        const totalEffort = allocationPlanGroupByUser?.allocations?.reduce((total, allocation) => {
          return total + getOverlapPeriodTime(allocation?.startAt, allocation?.endAt, startDate, endDate) * allocation.effort;
        }, 0)

        const otAndLeave = requestOfUser?.reduce((total, request) => {
          const isOverLap = getOverlapPeriodTime(request?.startAt, request?.endAt, startDate, endDate);
          if (request?.type === RequestTypes.OT && isOverLap) {
            total.ot += request.days
          } else if (request?.type === RequestTypes.LEAVE && isOverLap && request?.reason?.code !== ReasonTypeCodes?.WORK_FOR_HOME_LEAVE) {
            total.leave += request?.days;
          }
          return total
        }, { ot: 0, leave: 0 })

        totalLeave += otAndLeave.leave / totalDays;
        totalOt += otAndLeave.ot / totalDays;
        const manMonth = (totalEffort / totalDays);
        allocateInMoth[month] = manMonth?.toFixed(1);
        totalMM += manMonth;
        totalMMByRate += manMonth * rate
      })
      return {
        username: allocationPlanGroupByUser?.username,
        role: allocationPlanGroupByUser?.roleInProject,
        level: allocationPlanGroupByUser?.level || "",
        rate: rate,
        ...allocateInMoth,
        total: totalMM?.toFixed(1),
        totalByRate: totalMMByRate?.toFixed(1),
        totalOt,
        totalLeave
      }
    })
  }

  async reportPlan(projectId: string) {
    const versionActive = await this.versionPlanRepository.findOne({ projectId: projectId, status: AllocationPlansStatus.ACTIVE });
    const versionPublish = await this.versionPlanRepository.findOne({ projectId: projectId, status: AllocationPlansStatus.SUBMITTED });
    const project = await this.projectRepository.findOne({ id: projectId })

    let publish = null;
    if (versionPublish) {
      const allocations = await this.reportPlanInVersion(project, versionPublish);
      publish = { version: versionPublish?.version, status: versionPublish?.status, id: versionPublish?.id, allocations,reason:versionPublish?.reason }
    }

    let active = null;
    if (versionActive) {
      const activeAllocation = await this.reportPlanInVersion(project, versionActive);
      active = { version: versionActive?.version, status: versionActive?.status, id: versionActive?.id, allocations: activeAllocation }
    }

    return {
      ...project,
      versions: [active, publish]
    }
  }

  async getPlanHistory(projectId: string) {
    const versions = await this.versionPlanRepository.find({ where: [{ projectId: projectId, status: AllocationPlansStatus.INACTIVE }, { projectId: projectId, status: AllocationPlansStatus.ACTIVE }] });
    const project = await this.projectRepository.findOne({ id: projectId })
    const res = [];
    for (const version of versions) {
      const allocations = await this.reportPlanInVersion(project, version);
      res.push({
        ...version,
        allocations
      })
    }
    return res;
  }

  async checkPlanOfLastVersion(projectId: string) {
    const project = await this.projectRepository.findOne({ id: projectId })
    const lastVersion = await this.versionPlanRepository.findOne({ where: { projectId }, order: { version: 'DESC' } });
    return await this.reportPlanInVersion(project, lastVersion);
  }

  async dumpAllocationToAllocationPlan() {
    await this.allocationPlanRepository.createQueryBuilder().delete().from(AllocationPlanEntity).execute();
    await this.versionPlanRepository.createQueryBuilder().delete().from(VersionPlanEntity).execute();
    const projects = await this.projectRepository.find({ relations: ['allocations'] });
    const versions = projects?.map(project => ({ projectId: project?.id, version: 1, status: AllocationPlansStatus.ACTIVE }));
    const newVersions = await this.versionPlanRepository.save(versions);
    const newAllocationPlans: AllocationPlanEntity[] = []
    for (const project of projects) {
      const version = newVersions.find(version => version.projectId === project?.id);
      for (const allocation of project?.allocations || []) {
        const { billable, effort, startAt, endAt, projectId, userId, createdAt, updatedAt } = allocation;
        newAllocationPlans.push({ billable, effort, startAt, endAt, projectId, userId, versionId: version?.id, createdAt, updatedAt });
      }
    }
    await this.repo.save(newAllocationPlans)
    return "success"
  }
}