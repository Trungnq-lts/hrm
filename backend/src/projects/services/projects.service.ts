import { CloseProjectTitle, ENotification, generateNotificationBodyCloseProject, NotificationType } from '@Constant/notification';
import { ProjectCodes, ProjectStatuses, PROJECT_MANAGER_CODE, RoleInProject, ProjectHistoryTypes, UserProjectStatus} from '@Constant/project';
import { RolePerms } from '@Constant/role';
import { UserRoleInProject, UserRoles } from '@Constant/user';
import { UserIdentity } from '@Decorator/auth.decorator';
import { AllocationEntity } from '@/entities/allocation.entity';
import { CustomerEntity } from '@/entities/customer.entity';
import { DeviceEntity } from '@/entities/device.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { UserEntity } from '@/entities/user.entity';
import { NotificationFirebaseService } from '@/firebase/services/firebase.service';
import { NotificationService } from '@/notification/services/notification.service';
import { checkUserRole } from '@Util/checkrole';
import { CBadRequestException, CNotFoundRequestException } from '@Common/exception';
import { getUniqueListBy } from '@Common/util';
import { ErrorMessages } from '@Constant/error';
import { Injectable } from '@nestjs/common';
import { InjectEntityManager, InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { differenceInBusinessDays, endOfMonth, format, startOfMonth, sub } from 'date-fns';
import { EntityManager, In, IsNull, LessThanOrEqual, MoreThan, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { projects } from '../data/projects';
import { CreateProjectDto, GetMyProjectDTO, UpdateProjectAddMemberDto, UpdateProjectDto } from '../dto';
import { AddMemberToProjectRes, CreateProjectRes, UpdateProjectRes } from '../res';
import { CompanyEntity } from '@/entities/company.entity';
import { DepartmentEntity } from '@/entities/department.entity';
import { ProjectHistoryEntity } from '@/entities/project-history.entity';
import { ProjectHistoryService } from '@/projects-history/services/projects-history.service';
import { VersionPlanEntity } from '@/entities/versionPlan.entity';
import { AllocationPlansStatus } from '@/common/constant/allocationPlans';
import { AllocationPlanEntity } from '@/entities/allcationsPlan.entity';

@Injectable()
export class ProjectService extends TypeOrmCrudService<ProjectEntity> {
  constructor(
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(UserProjectEntity)
    private userProjectRepository: Repository<UserProjectEntity>,
    @InjectRepository(AllocationEntity)
    private allocationRepository: Repository<AllocationEntity>,
    @InjectRepository(CustomerEntity)
    private customerRepository: Repository<CustomerEntity>,
    @InjectRepository(DeviceEntity)
    private deviceRepository: Repository<DeviceEntity>,
    private notificationService: NotificationService,
    private notificationFirebaseService: NotificationFirebaseService,
    @InjectRepository(CompanyEntity)
    private companyRepository: Repository<CompanyEntity>,
    @InjectRepository(DepartmentEntity)
    private departmentRepository: Repository<DepartmentEntity>,
    @InjectRepository(ProjectHistoryEntity)
    private projectHistoryRepository: Repository<ProjectHistoryEntity>,
    @InjectRepository(VersionPlanEntity)
    private versionPlanRepository: Repository<VersionPlanEntity>,
    @InjectRepository(AllocationPlanEntity)
    private allocationPlanRepository: Repository<AllocationPlanEntity>,
    @InjectEntityManager()
    private readonly entityManager: EntityManager,
  ) {
    super(projectRepository);
  }

  async dumpProjects(userHrm?: UserEntity, userPm?: UserEntity, userMember?: UserEntity[]) {
    const count = await this.repo.count();
    const countUserProject = await this.userProjectRepository.count();
    if (projects && projects.length > 0) {
      if (count === 0) {
        await this.repo.insert(projects);
      }
      if (countUserProject === 0) {
        const dailyLeaveProject = await this.repo.findOne({ where: { code: ProjectCodes.DAILY_LEAVE } });
        await this.userProjectRepository.save({ userId: userHrm?.id, projectId: dailyLeaveProject?.id, roleInProject: RoleInProject.PM });
      }
    }
  }

  async delete(id: string) {
    const projectHasAllocation = await this.allocationRepository.find({ where: { projectId: id } });
    if (projectHasAllocation && projectHasAllocation.length > 0) throw new CBadRequestException(ErrorMessages.CAN_NOT_DELETE_PROJECT_HAS_ALLOCATION);
    const currentProject = await this.repo.findOne(id)
    await this.repo.softDelete({ id: In([id]) });
    const userProjects = await this.userProjectRepository.find({ where: { projectId: id } });
    await this.userProjectRepository?.softDelete(userProjects?.map(userProject => userProject.id));
    currentProject['pmId'] = userProjects?.find(x=>x.roleInProject == UserRoleInProject.PM).userId
    await this.projectHistoryRepository.save({projectId: currentProject?.id, type: ProjectHistoryTypes.CREATED, data: JSON.stringify(currentProject)})
  }


  async __isPermissionCreateUpdate(user: UserIdentity) {
    const isCreate = checkUserRole(user, [RolePerms.CREATE_PROJECT, RolePerms.UPDATE_PROJECT])
    if (!isCreate) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_USER_ROLE_TO_CREATE_PROJECT);
    }
  }

  async __hasPM(id: string) {
    const pmExist = await this.userRepository.findOne({ where: { roleId: UserRoles.PM, id } });
    if (!pmExist) throw new CBadRequestException(ErrorMessages.INVALID_USER_IS_PM);
  }

  async __hasCustomer(id: string) {
    const customer = await this.customerRepository.findOne({ where: { id } });
    if (!customer) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_CUSTOMER);
  }

  async __hasProjectWithCode(code: string) {
    const projectExist = await this.projectRepository.findOne({ where: { code }, });
    if (projectExist || projectExist?.code) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_PROJECT_EXIST);
    }
  }

  async __hasAllocation(userProjectExist: UserProjectEntity, projectId: string) {
    const allocationOfPMExist: AllocationEntity = await this.allocationRepository.findOne({ where: { userId: userProjectExist?.userId, projectId } });
    if (allocationOfPMExist) {
      await this.allocationRepository.softDelete({ id: In([allocationOfPMExist?.id]) });
    }
  }

  async _findProjectById(id: string) {
    const project = await this.projectRepository.findOne({ where: { id } });
    if (!project) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_PROJECT);
    return project;
  }

  async createNewVersion(projectId:string){
    this.versionPlanRepository.save({projectId,status:AllocationPlansStatus.DRAFT,reason:"",version:1})
  }
  async create(payload: CreateProjectDto, user: UserIdentity): Promise<CreateProjectRes> {
    await this.__isPermissionCreateUpdate(user);
    const { pm, ...data } = payload;
    let { startAt, endAt } = data;
    const status = ProjectStatuses.NOT_STARTED;
    startAt = new Date(`${startAt} 00:00:00`);
    endAt = new Date(`${endAt} 23:59:59`);
    await this.__hasCustomer(data?.customerId);
    await this.__hasProjectWithCode(data?.code);
    const project = await this.repo.save({ ...data, startAt, endAt, status });
    const userProject = await this.userProjectRepository.save({ ...pm, projectId: project?.id, roleInProject: UserRoleInProject.PM });
    if (!userProject) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_USER_PROJECT);
    try {
      const { effort, userId } = pm;
      const actualDays = (differenceInBusinessDays(new Date(endAt), new Date(startAt)) + 1) * +effort;
      await this.allocationRepository.save({ actualDays, effort, userId, projectId: project?.id, startAt, endAt, billable: true });
      project['pmId'] = userProject?.userId
      await this.projectHistoryRepository.save({projectId: project?.id, userId: user?.sub, type: ProjectHistoryTypes.CREATED, data: JSON.stringify(project)})
      await this.createNewVersion(project?.id)
      return await this.repo
        .createQueryBuilder('project')
        .leftJoinAndSelect('project.userProjects', 'userProjects')
        .where({ id: project?.id })
        .andWhere('userProjects.roleInProject IN (:userRoleInProject)', { userRoleInProject: [UserRoleInProject.PM] })
        .getOne();
    } catch (e) {
      console.log('projects.service=>create :>> e', e);
      throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_CREATE_PROJECT);
    }
  }
 
  async updateAllocationPlan  (versionId:string,end:Date,manager:EntityManager){
    const allocationPlanInActiveVersion = await this.allocationPlanRepository.find({versionId:versionId,startAt:LessThanOrEqual(end),endAt:MoreThan(end)});
    const updateAllocationsInProject = allocationPlanInActiveVersion.map(allocation => ({ ...allocation, endAt: end }));
    await manager.save(AllocationPlanEntity,updateAllocationsInProject)

    const deleteAllocationPlans =  await this.allocationPlanRepository.find({versionId:versionId,startAt:MoreThan(end)});
    if(deleteAllocationPlans.length) await manager.delete(AllocationPlanEntity,deleteAllocationPlans?.map(deleteAllocationPlan=>deleteAllocationPlan.id))
  }
  async _handleCloseProject(project: ProjectEntity,manager:EntityManager) {
    try {
      // cập nhật lại allocation trong dự án khi quá ngày kết thúc
      const allocationsInProject = await this.allocationRepository.find({ where: { projectId: project.id, endAt: MoreThan(project.endAt),startAt:LessThanOrEqual(project?.endAt) } });
      const pmOfProjects = await this.userProjectRepository.find({ where: { projectId: project.id, roleInProject: RoleInProject.PM } });
      const newAllocationsInProject = allocationsInProject.map(allocation => ({ ...allocation, endAt: project.endAt }));
      await manager.save(AllocationEntity,newAllocationsInProject);
      const allocationsInProjectMoreEnd = await this.allocationRepository.find({ where: { projectId: project.id, startAt: MoreThan(project.endAt),} });
      if(allocationsInProjectMoreEnd.length) await manager.delete(AllocationEntity,allocationsInProjectMoreEnd?.map(allocation=>allocation.id));
      //cập nhật là active plan và last plan
      const activeVersion = await this.versionPlanRepository.findOne({projectId:project?.id,status:AllocationPlansStatus.ACTIVE});
      await this.updateAllocationPlan(activeVersion.id,project?.endAt,manager)
      const lastVersion = await this.versionPlanRepository.findOne({where:{projectId:project?.id,},order:{version:"DESC"}});
      if(lastVersion?.id !== activeVersion?.id)  await this.updateAllocationPlan(lastVersion?.id,project?.endAt,manager)
      
      //notify to PM web and 
      // Push notification
      for (const pmOfProject of pmOfProjects) {
        this.notificationService.sendNotification(pmOfProject.userId, NotificationType.CLOSE_PROJECT, ENotification.CLOSE_PROJECT_TITLE, ENotification.CLOSE_PROJECT_BODY, {
          endAt: format(project.endAt, 'dd-MM-yyyy'),
          projectTitle: project.title || '',
        });
      }
      //End push notification

      //notify to PM app
      const userIds = pmOfProjects?.map(pm => pm.userId);
      const devices = await this.deviceRepository.find({ where: { userId: In(userIds), isActive: true } });
      const tokens = devices?.map(device => device.deviceToken);
      if (tokens.length) {
        await this.notificationFirebaseService.sendNotificationToTokensService(tokens, CloseProjectTitle, generateNotificationBodyCloseProject(project.title, format(project.endAt, 'dd-MM-yyyy')))
      }
    } catch (error) {
      throw new CNotFoundRequestException(error.message);
    }
  }
  async update(projectId: string, payload: UpdateProjectDto, user: UserIdentity): Promise<UpdateProjectRes> {
    return await this.entityManager.transaction(async(manager)=>{
      try {
        const userProjects = await this.userProjectRepository.find({ where: { projectId: projectId } });
        await this.__isPermissionCreateUpdate(user);
        const { pm, ...data } = payload;
        const { effort, userId } = pm;
        const { customerId } = data;
        let { startAt, endAt } = data;
        startAt = new Date(`${startAt} 00:00:00`);
        endAt = new Date(`${endAt} 23:59:59`);
        await this.__hasCustomer(customerId);
        const currentProject = await manager.save(ProjectEntity,{ id: projectId, ...data, startAt, endAt });
        const userProjectExist = userProjects.filter(v =>
          (v?.projectId === projectId && v?.roleInProject === UserRoleInProject.PM)
          || (v?.userId === userId && v?.projectId === projectId && v?.roleInProject === UserRoleInProject.MEMBER)).map(v => { return v?.id });
        if (userProjectExist) {
          await manager.delete(UserProjectEntity,{ id: In(userProjectExist) });
        }
        const updateUserProject = await manager.save(UserProjectEntity,{ userId, projectId, roleInProject: UserRoleInProject.PM });
  
        if (currentProject.status === ProjectStatuses.CLOSED) {
          await this._handleCloseProject(currentProject,manager);
        }
  
        /**
         * tạm ẩn chức năng tự add allocation cho pm mới, ( luộn có effort = 0)
         * thêm mới chức năng allocation plan cho dự án nên hạn chế chỉnh sửa trực tiếp allcation mà phải thông qua plan
         */
        // const actualDays = (differenceInBusinessDays(new Date(endAt), new Date(startAt)) + 1) * +effort;
        // const allocationOfNewPMExist = await this.allocationRepository.find({ where: { userId, projectId } });
  
        // if (!allocationOfNewPMExist.length) {
        //   await this.allocationRepository.save({ effort, actualDays, userId, projectId, startAt, endAt, billable: true });
        // }
        currentProject['pmId'] = updateUserProject?.userId
        await manager.save(ProjectHistoryEntity,{projectId: currentProject?.id, userId: user?.sub, type: ProjectHistoryTypes.INFORMATION, data: JSON.stringify(currentProject)})
        return await this.repo
          .createQueryBuilder('project')
          .leftJoinAndSelect('project.userProjects', 'userProjects')
          .where({ id: projectId, deletedAt: IsNull() })
          .andWhere('userProjects.roleInProject IN (:userRoleInProject)', { userRoleInProject: [UserRoleInProject.PM] })
          .getOne();
      } catch (e) {
        console.log('projects.service=>update :>> e', e);
        throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_UPDATE_PROJECT);
      }
    })
    
  }

  async addMemberToProject(
    projectId: string,
    payload: UpdateProjectAddMemberDto,
    user: UserIdentity,
  ): Promise<AddMemberToProjectRes> {
    try {
      const pmInProject = await this.userProjectRepository.find({ where: { projectId, userId: user?.sub, roleInProject: UserRoleInProject.PM } });
      if (!pmInProject) throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_ASSIGN_MEMBER_TO_PROJECT);

      const usersInProject = payload?.usersProjects.map(up => ({ ...up, projectId }));
      const usersInProjectNotPM = await this.userProjectRepository.find({ where: { projectId, roleInProject: RoleInProject.MEMBER } }); //userId: Not([user?.sub]),
      await this.userProjectRepository.delete({ id: In(usersInProjectNotPM.map(v => v.id)) });
      const userProjectUnique = getUniqueListBy(usersInProject, 'userId');
      await this.userProjectRepository.save(userProjectUnique);

      return await this.repo
        .createQueryBuilder('project')
        .leftJoinAndSelect('project.userProjects', 'userProjects')
        .where({ id: projectId })
        .andWhere('userProjects.roleInProject IN (:userRoleInProject)', { userRoleInProject: [UserRoleInProject.MEMBER] })
        .getOne();
    } catch (e) {
      throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_UPDATE_PROJECT);
    }
  }

  async fetchProjectByUserId(userId: string, isMember: boolean) {
    try {
      const result = await this.userProjectRepository.find({ relations: ['project', 'user'], where: { userId }, });
      const data = result.reduce((sum, userProject) => {
        if (userProject.project) {
          const { id, username, fullname, departmentId } = userProject?.user
          sum.push({ ...userProject, user: { id, username, fullname, departmentId } })
        }
        return sum
      }, [])
      return { data, total: data.length };
    } catch (err) {
      throw new CNotFoundRequestException(ErrorMessages.SERVER_INTERNAL);
    }
  }

  /**
   * get projects but user can create leave in this project
   * @param user 
   * @param params 
   * @returns 
   */
  async getProjectsByUser(user: UserIdentity, params: GetMyProjectDTO) {
    const userId = user.sub;
    const currentDate = new Date();
    let startAt = startOfMonth(sub(currentDate, { months: 1 }));
    let endAt = endOfMonth(currentDate);
    if (params?.startAt && params?.endAt) {
      startAt = startOfMonth(new Date(params.startAt));
      endAt = endOfMonth(new Date(params.endAt));
    }
    const projects = await this.repo.find({ where: { status: Not(ProjectStatuses.CLOSED) }, relations: ['userProjects'] });
    const allocations = await this.allocationRepository.find({ where: { startAt: LessThanOrEqual(endAt), endAt: MoreThanOrEqual(startAt), effort: MoreThan(0) } });
    const users = await this.userRepository.find({})
    let data = projects.reduce((total, project) => {
      const hasCurrentUser = project?.userProjects?.some(userProject => userProject.userId === userId);
      const hasAllocation = allocations?.some(allocation => allocation.projectId === project.id && allocation.userId === userId);
      const isProjectOfPM = PROJECT_MANAGER_CODE?.includes(project?.code) && user?.role !== UserRoles.MEMBER;
      //trả về những dự án mà user được add và hoặc dự án manager (với PM) hoặc dự án daily leave
      if (hasCurrentUser && (hasAllocation || isProjectOfPM)) {
        const pmId = project?.userProjects?.find(userProject => userProject.roleInProject === RoleInProject.PM)?.userId;
        const pm = users?.find(user => user.id === pmId)
        total = [...total, { ...project, userProjects: [], pmId, pm: { id: pm?.id, username: pm?.username } }]
      }
      return total;
    }, [])

    return {
      total: data?.length,
      data
    }
  }

  async getMemberInProject(projectId: string, date?: string) {
    try {
      const filter: any = {};
      if (date) {
        const currentDate = new Date(date);
        const startDate = startOfMonth(currentDate);
        const endDate = endOfMonth(currentDate);
        filter.startAt = LessThanOrEqual(endDate);
        filter.endAt = MoreThanOrEqual(startDate);
      }
      const allocations = await this.allocationRepository.find({
        relations: ["user"],
        where: {
          project: { id: projectId },
          ...filter
        },
        order: {
          endAt: "DESC"
        }
      })

      const userProjects = await this.userProjectRepository.find({
        where: {
          projectId: projectId,
        },
        relations: ["user"],
        order: { status: 'ASC', roleInProject: "DESC" }
      })

      const res = userProjects.map(up => {
        return {
          userId: up.userId,
          projectId: up.projectId,
          username: up?.user?.username,
          id: up.id,
          roleInProject: up?.roleInProject,
          allocations: [] as AllocationEntity[],
          entryDate: up?.user?.entryDate,
          status: up?.status,
          isEnable: up?.user?.isActive
        }
      });

      for (const allocation of allocations) {
        const exist = res.find((r => r.userId == allocation.userId));
        if (!exist) {
          res.push({
            userId: allocation?.userId,
            projectId: allocation?.projectId,
            username: allocation?.user?.username,
            id: null,
            roleInProject: null,
            allocations: [{ ...allocation, user: null, project: null }],
            entryDate: allocation?.user?.entryDate,
            status: UserProjectStatus.INACTIVE,
            isEnable: false
          })
        } else {
          exist?.allocations?.push({ ...allocation, user: null, project: null })
        }
      }
      return res;
    } catch (err) {
      console.log(err);
      throw new CNotFoundRequestException(ErrorMessages.SERVER_INTERNAL);
    }
  }

  // upload file excel project
  async startUploadFile(projectEntity: ProjectEntity, file: Express.Multer.File) {
    if (!['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype)) {
      return false;
    }

    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    const data = XLSX.utils.sheet_to_json(ws, {
      // header: 1,
      raw: false,
      // dateNF: 'dd-mm-yyyy',
    });

    const projectInData = await this.repo.find();
    const projectList: CreateProjectDto[] = [];
    const listProjectUpdate: ProjectEntity[] = [];

    data && data?.length > 0 && data.forEach(async item => {
      if (item['Project Code']) {
        let haveProject = false;

        for (const itemProject of projectInData) {
          if (itemProject.code.toLocaleLowerCase() === item['Project Code'].toLocaleLowerCase()) {
            haveProject = true;
            if (item['Entity']) {
              const company = item['Entity'];
              listProjectUpdate.push({ ...itemProject, company });
            }
            break;
          }
        }

        const project: CreateProjectDto = new CreateProjectDto();
        project.title = item['Project Name']?.trim();
        project.code = item['Project Code']?.trim();

        if (item['Start Date']) {
          const listNumber = item['Start Date']?.trim().split('/');
          const month = parseInt(listNumber[0], 10);
          const day = parseInt(listNumber[1], 10);
          const year = parseInt(listNumber[2], 10);
          const startAt = new Date(year, month - 1, day);
          project.startAt = startAt;
        }

        if (item['End Date']) {
          const listNumber = item['End Date']?.trim().split('/');
          const month = parseInt(listNumber[0], 10);
          const day = parseInt(listNumber[1], 10);
          const year = parseInt(listNumber[2], 10);
          const endAt = new Date(year, month - 1, day);
          project.endAt = endAt;
        }

        let status = '';
        status = item['Status']?.trim();
        switch (status) {
          case 'Signed':
            project.status = ProjectStatuses.NOT_STARTED;
            break;
          case 'Not Started':
            project.status = ProjectStatuses.NOT_STARTED;
            break;
          case 'In Progress':
            project.status = ProjectStatuses.IN_PROGRESS;
            break;
          case 'Closed':
            project.status = ProjectStatuses.CLOSED;
            break;
          case 'Cancelled':
            project.status = ProjectStatuses.CLOSED;
            break;
          default:
            project.status = ProjectStatuses.NOT_STARTED;
            break;
        }

        // Not enough information in excel file
        if (item['customer']) {
        }

        if (item['Entity']) {
          project.company = item['Entity'];
        }

        if (item['Department']) {
          const nameDeparment = item['Department'];
          const nameCompany = item['Entity'];
          const idCompany = await this.companyRepository.findOne({ where: { code: nameCompany } });
          const idDepartment = await this.departmentRepository.findOne({ where: { code: nameDeparment, companyId: idCompany.id } })
          project.departmentId = idDepartment?.id;
        }

        if (item['Size In MM']) {
          project.estimationEffort = parseFloat(item['Size In MM']);
        }

        if (!haveProject) {
          projectList.push(project);
        }
        const saveProjectList = await this.repo.save(projectList);
        for (let item of saveProjectList) {
          await this.projectHistoryRepository.save({projectId: item?.id, type: ProjectHistoryTypes.CREATED, data: JSON.stringify(item)})
        }
      }
    });

    const saveListprojectUpdate = await this.repo.save(listProjectUpdate);
    for (let item of saveListprojectUpdate) {
      await this.projectHistoryRepository.save({projectId: item?.id, type: ProjectHistoryTypes.INFORMATION, data: JSON.stringify(item)})
    }
  }

  async getProjectInTimeRange(time: string) {
    const projectList = await this.projectRepository.find({ select: ['id', 'code', 'customerId', 'startAt', 'billableEffort', 'estimationEffort',] })
    const customers = await this.customerRepository.find({ select: ['id', 'name',] })
    const data = projectList.filter(project =>
      time.length > 4 ? format(project.startAt, 'MM/yyyy') == time : format(project.startAt, 'yyyy') == time
    )
    return { data }
  }
}
