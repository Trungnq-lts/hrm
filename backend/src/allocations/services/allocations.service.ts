import { projectDailyCodes, ProjectStatuses } from '@Constant/project';
import { TimekeepingError, TimekeepingErrorReason, TimekeepingErrorStatus } from '@Constant/timekeeping-error';
import { StatusContract } from '@Constant/type-employee';
import { RateByRank, UserDepartment, UserRoleInProject } from '@Constant/user';
import { UserIdentity } from '@Decorator/auth.decorator';
import { AllocationEntity } from '@/entities/allocation.entity';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { ContractEntity } from '@/entities/contract.entity';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { CustomerEntity } from '@/entities/customer.entity';
import { DepartmentEntity } from '@/entities/department.entity';
import { ErrorEntity } from '@/entities/error.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { ReasonEntity } from '@/entities/reason.entity';
import { RequestEntity } from '@/entities/request.entity';
import { TimekeepingErrorEntity } from '@/entities/timekeeping-error.entity';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { UnAllocationEntity } from '@/entities/unallocation.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { UserEntity } from '@/entities/user.entity';
import { AllocationStatus, DayOfWeek, EffortDefault, TypeBillable, TypeDailyLeave } from '@Constant/allocation';
import { ErrorMessages } from '@Constant/error';
import { ReasonLeaveCodes, ReasonOTCodes } from '@Constant/reason';
import { ReasonTypeLeaveCodes } from '@Constant/reason-type';
import { AFTER_TEN_AM, BEFORE_FIFTEEN_THIRDTY_PM, LEAVE_FULL_DAY, LEAVE_HALF_DAY, LUNCH_BREAK, RequestPartialTypes, RequestStatuses, RequestTypes, TIME_START_LEAVE_REQUEST_AFTERNOON, TIME_START_LEAVE_REQUEST_MORNING } from '@Constant/request';
import { CBadRequestException } from '@Exception/index';
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { fetchDatesInRangeTime, getOverlapPeriodTime, isSameDay, isWeekend } from '@Util/index';
import { add, addDays, differenceInBusinessDays, differenceInDays, differenceInMonths, eachMonthOfInterval, eachQuarterOfInterval, eachWeekOfInterval, endOfDay, endOfMonth, endOfQuarter, endOfWeek, endOfYear, format, getDate, getDay, getHours, getMinutes, getMonth, getYear, isAfter, isBefore, isEqual, startOfDay, startOfMonth, startOfQuarter, startOfWeek, startOfYear } from 'date-fns';
import { Workbook, Worksheet } from 'exceljs';
import { Response } from 'express';
import { Between, In, LessThan, LessThanOrEqual, Like, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { SHEET_MM_COLUMNS, SHEET_MM_PM_COLUMNS, SHEET_THUY_COI_COLUMNS } from '@Constant/excel';
import { allocations } from '../data/allocation';
import { CreateAllocationDto, UpdateAllocationDto } from '../dto/index';
import { RanksEntity } from '@/entities/rank.entity';
import { BudgetPlanEntity } from '@/entities/budgetPlan.entity';
startOfMonth

const DEFAULT_LIMIT = 5;
const DEFAULT_OFFSET = 1;
type ResourceAllocate = { month: number, EMP: number, CON: number, billable: number, unBillable: number, allocated: number, unAllocate: number };
type TableDepartmentResource = { department: String, EMP: number, CON: number, billable: number, unBillable: number, allocated: number, unAllocate: number };
type TableProjectResource = { month: number, project: String, EMP: number, CON: number, billable: number, unBillable: number, allocated: number, unAllocate: number };
type AllocationInDay = { projectId?: string, projectCode?: string, effort?: number, billable?: boolean }

@Injectable()
export class AllocationService extends TypeOrmCrudService<AllocationEntity> {
  getUserCurrent(req: any, user: UserIdentity) {
    throw new Error('Method not implemented.');
  }
  constructor(
    @InjectRepository(AllocationEntity)
    private allocationRepository: Repository<AllocationEntity>,
    @InjectRepository(UserProjectEntity)
    private userProjectRepository: Repository<UserProjectEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(RequestEntity)
    private requestRepository: Repository<RequestEntity>,
    @InjectRepository(ConfigHolidayEntity)
    private ConfigHolidayRepository: Repository<ConfigHolidayEntity>,
    @InjectRepository(UnAllocationEntity)
    private unAllocationRepository: Repository<UnAllocationEntity>,
    @InjectRepository(ContractEntity)
    private contractRepository: Repository<ContractEntity>,
    @InjectRepository(ContractHistoryEntity)
    private contractHistoryRepository: Repository<ContractHistoryEntity>,
    @InjectRepository(TimeKeepingEntity)
    private timeKeepingRepository: Repository<TimeKeepingEntity>,
    @InjectRepository(TimekeepingErrorEntity)
    private timeKeepingErrorRepository: Repository<TimekeepingErrorEntity>,
    @InjectRepository(ErrorEntity)
    private errorRepository: Repository<ErrorEntity>,
    @InjectRepository(DepartmentEntity)
    private departmentRepository: Repository<DepartmentEntity>,
    @InjectRepository(ReasonEntity)
    private reasonRepository: Repository<ReasonEntity>,
    @InjectRepository(CustomerEntity)
    private customerRepository: Repository<CustomerEntity>,
    @InjectRepository(RanksEntity)
    private rankRepository: Repository<RanksEntity>,
    @InjectRepository(BudgetPlanEntity)
    private budgetPlanRepository: Repository<BudgetPlanEntity>,
  ) {
    super(allocationRepository);
  }

  private readonly logger = new Logger(AllocationService?.name);

  async __getUserUnAllocation({ param, projectParameter, queryText, parameter, month, year, listUser, listUserName, userNameParameter }) {
    const data: { username: string, data: any }[] = await this.allocationRepository.query(queryText, parameter);
    let listUnAllocation = await this.unAllocationRepository.find({ where: { month: parseInt(month), year: parseInt(year) } });
    if (!(param?.project && projectParameter?.length > 0)) {
      for (const item of listUnAllocation) {
        const username = listUser.find((u) => u?.id === item?.userId)?.username;
        const departmentId = listUser.find((u) => u?.departmentId === param?.department && item?.userId === u?.id)?.departmentId;
        const isExist = data.find((u) => u?.username === username);
        const isFindUser = (listUserName && listUserName.find((u) => username?.search(u) != -1));
        if ((!param?.username || isFindUser)
          && !(param?.project && projectParameter?.length > 0)
          && (!param?.department || departmentId)
          && (!isExist)) {
          data.push({ username: username, data: '' });
        }
      }
    }
    return data;
  }

  async __filterUnAllocation({ listUser, month, year }) {
    let filterAllocation = '';
    const unAllocation = await this.unAllocationRepository.find({ where: { month: parseInt(month), year: parseInt(year) } });
    filterAllocation = unAllocation.length > 0 ? ' AND (' : '';

    for (let item of unAllocation) {
      const username = listUser.find((u) => u?.id === item?.userId)?.username;
      filterAllocation = (filterAllocation.length <= 6) ? filterAllocation + `u.username = "${username}" ` : filterAllocation + ` || u.username = "${username}" `;
    }
    if (filterAllocation.length > 0) filterAllocation = filterAllocation + ') ';

    return filterAllocation;
  }

  async getUserCurrentInAllocation(param: any, userId: string) {
    const dataMonth: string = param?.month;
    const currentDate = new Date();
    let [year, month] = dataMonth ? dataMonth.split('-') : [];
    month = month ? month : (currentDate.getMonth() + 1).toString();
    year = year ? year : (currentDate.getFullYear()).toString();
    currentDate.setFullYear(parseInt(year));
    currentDate.setMonth(parseInt(month) - 1);
    const monthString = parseInt(month) > 10 ? parseInt(month) : `0${parseInt(month)}`;
    const startDate = `${year}-${monthString}-01 00:00:01`;
    const endDay = endOfMonth(currentDate).getDate();
    const endDate = `${year}-${monthString}-${endDay} 23:59:59`;
    const limit = param?.take && !isNaN(param?.take) ? parseInt(param?.take) : DEFAULT_LIMIT;
    const offset = param?.page && !isNaN(param?.page) ? parseInt(param?.page) : DEFAULT_OFFSET;

    let data = [];
    let filterUserCurrent = '';

    if (userId) {
      filterUserCurrent = `AND u.id = ?`;
    }

    const queryText = `
      SELECT 
        username, JSON_ARRAYAGG(data) as data
      FROM
        (SELECT u.username,u.department_id, u.id,
          p.title as project,
          JSON_OBJECT(
            'project', p.title,'projectId',p.id, 'allocate', JSON_ARRAYAGG(JSON_OBJECT('effort', a.effort, 'startAt', a.start_at, 'endAt', a.end_at)) 
          ) as data
        FROM allocations a
        INNER JOIN projects p ON a.project_id = p.id
        INNER JOIN users u ON a.user_id = u.id
        WHERE (u.is_active = 1) AND
          ((a.start_at >= ? AND a.start_at <= ? ) OR
          (a.end_at >= ? AND a.end_at <= ? ) OR
          (a.start_at < ? AND a.end_at > ?))
          ${filterUserCurrent}
        GROUP BY u.username, project, u.department_id
        ORDER BY u.username, a.start_at
        ) tbl
      GROUP BY username `;

    let parameter = [startDate, endDate, startDate, endDate, startDate, endDate];
    if (userId) {
      parameter = parameter.concat([userId]);
    }

    let dataUnAllocations = [];
    dataUnAllocations = await this.allocationRepository.query(queryText, parameter);
    const total = dataUnAllocations.length;
    const pageCount: number = total % limit == 0 ? total / limit : Math.floor(total / limit) + 1;
    let startPoint = limit * (offset - 1);
    let endPoint = limit + startPoint;
    endPoint = (endPoint > dataUnAllocations.length) ? dataUnAllocations.length : endPoint;
    data = dataUnAllocations.slice(startPoint, endPoint)

    return {
      data,
      total,
      pageCount,
      page: parseInt(param?.page),
      month: parseInt(month),
      year: parseInt(year),
      count: data.length,
    };
  }

  async getUserAllocation(param: any, user?: UserIdentity) {
    const { currentPage, pageSize, project, username, month, status, department, company, contractType } = param;
    const currentDate = new Date(month);
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate);
    const timeFilter = {
      startAt: LessThan(endDate),
      endAt: MoreThanOrEqual(startDate)
    }

    const departmentFilter: any = {
      deletedAt: null
    }
    if (company) {
      departmentFilter.companyId = company
    }
    if (department) {
      departmentFilter.code = department
    }

    const userFilter: any = {};
    if (user) {
      userFilter.id = user.sub
    }
    if (username) {
      userFilter.username = Like(`%${username}%`)
    }
    if (Object.keys(departmentFilter).length > 0) {
      userFilter.department = departmentFilter;
    }

    let listUser = await this.userRepository.find({
      where: [{ ...userFilter, isActive: true }, { ...userFilter, isActive: false, banAt: MoreThanOrEqual(startDate) }],
      relations: ['allocations', 'department'],
      order: { username: 'ASC' }
    })

    let users = [...listUser]
    if (project !== '') {
      const usersProject = await this.userProjectRepository.find({ where: { projectId: project }, select: ['userId', 'projectId'] });
      if (usersProject.length > 0) {
        users = listUser.filter(user => usersProject.some(userProject => userProject.userId === user.id))
      }
    }
    const projects = await this.projectRepository.find();
    const holidays = await this.ConfigHolidayRepository.find({ where: timeFilter })
    const contractHistories = await this.contractHistoryRepository.find({ where: [{ ...timeFilter, isActive: true }, { startAt: LessThan(endDate), endAt: null, isActive: true }] })
    const requests = await this.requestRepository.find({ where: { ...timeFilter, status: RequestStatuses.APPROVED }, relations: ['reason', 'project'] })

    /**
     * lấy ra dữ liệu allocation được nhóm theo project , project được nhóm theo user
     */
    const allocationsOfUsers = users.reduce((sum, user) => {
      const allocationGroupByProjects: { projectId: string, allocations: AllocationEntity[] }[] = [];
      const isContract = contractHistories?.some(contract => contract.userId === user.id)
      if (isContract && user.department) {
        for (const allocation of user.allocations) {
          const isAllocationInPeriod = allocation.effort > 0 && allocation.startAt?.getTime() <= endDate?.getTime() && allocation.endAt?.getTime() >= startDate.getTime();
          let isInProject = true;
          if (project) {
            isInProject = allocation.projectId === project
          }
          if (isAllocationInPeriod && isInProject && allocation.effort > 0) {
            const index = allocationGroupByProjects.findIndex(allocationGroupByProject => allocationGroupByProject.projectId === allocation.projectId);
            if (index === -1) {
              allocationGroupByProjects.push({ projectId: allocation.projectId, allocations: [allocation] })
            }
            else {
              allocationGroupByProjects[index].allocations.push(allocation)
            }
          }
        }

        const projectOfUser = allocationGroupByProjects.map(allocationGroupByProject => {
          const project = projects.find(project => allocationGroupByProject.projectId === project.id);
          const isInDailyProject = projectDailyCodes?.includes(project?.code)
          return {
            project: project?.code,
            projectId: project?.id,
            allocate: allocationGroupByProject.allocations,
            isDaily: isInDailyProject,
          }
        })
        const leaveRequests = [];
        const otRequests = [];
        const contracts = contractHistories.filter(contractHistory => contractHistory.userId === user.id)
        const isHasContract = !contractType || contracts.find(v => v?.status === contractType);
        for (const request of requests) {
          if (request.userId === user.id) {
            if (request.type === RequestTypes.LEAVE && request.reason.code !== ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE
              && !holidays.some(holiday => request.startAt?.getTime() >= holiday.startAt?.getTime() && request.endAt?.getTime() <= holiday.endAt?.getTime())
            ) {
              leaveRequests.push(request)
            }
            else if (request.type === RequestTypes.OT) {
              otRequests.push(request)
            }
          }
        }
        if (isHasContract) {
          sum.push(
            {
              userId: user.id,
              username: user.username,
              banAt: user.banAt,
              data: projectOfUser,
              leaveRequests,
              otRequests,
              contracts,
              lever: user.standard,
              rate: RateByRank[user.standard],
            }
          )
        }
      }
      return sum;
    }, [] as {
      userId: string,
      username: string,
      banAt: Date,
      data: {
        project: string;
        projectId: string;
        allocate: AllocationEntity[];
        isDaily: boolean
      }[],
      leaveRequests: RequestEntity[],
      otRequests: RequestEntity[],
      contracts: ContractHistoryEntity[],
      lever: string,
      rate: string,
    }[])

    let dataRes = []
    let totalUnBillEffort = 0;
    let totalUnAllocation = 0;

    /**
     *  tính toán trả về res
     */
    if (status === AllocationStatus.UNALLOCATION) {
      dataRes = allocationsOfUsers.reduce((sum, allocationsOfUser) => {
        let totalEffortOfUser = 0;
        let standardOfUser = 0;
        let leavesDay = 0;

        for (const request of allocationsOfUser.leaveRequests) {
          const days = getOverlapPeriodTime(request.startAt, request.endAt, startDate, endDate);
          leavesDay += request.partialDay === RequestPartialTypes.FULL_DAY ? days * LEAVE_FULL_DAY : days * LEAVE_HALF_DAY
        }
        for (const element of allocationsOfUser.data) {
          if (element.isDaily) continue;
          element.allocate.forEach(allocation => {
            if (allocation.effort > 0) {
              const dayOfAllocation = allocationsOfUser.contracts.reduce((sum, contract) => {
                return sum + getOverlapPeriodTime(allocation.startAt, allocation.endAt, startDate, endDate, contract.startAt, contract.endAt || endDate);
              }, 0)

              const holidayInAllocate = holidays.reduce((total, holiday) => {
                if (holiday.startAt?.getTime() <= allocation.endAt?.getTime() && holiday.endAt?.getTime() >= allocation.startAt?.getTime())
                  return total + getOverlapPeriodTime(holiday.startAt, holiday.endAt, startDate, endDate, allocation.startAt, allocation.endAt)
                return total
              }, 0);

              const requestInAllocate = allocationsOfUser.leaveRequests.reduce((total, request) => {
                const days = getOverlapPeriodTime(request.startAt, request.endAt, startDate, endDate, allocation.startAt, allocation.endAt);
                if (request.partialDay === RequestPartialTypes.FULL_DAY) {
                  return total + days;
                }
                return total + days * LEAVE_HALF_DAY
              }, 0)
              if (dayOfAllocation - holidayInAllocate - requestInAllocate > 0) {
                totalEffortOfUser += (dayOfAllocation - holidayInAllocate - requestInAllocate) * allocation.effort
              }
            }

          })
        }

        for (const contract of allocationsOfUser.contracts) {
          const totalHolidayInContract = holidays.reduce((sum, holiday) => {
            if (holiday.startAt?.getTime() <= endDate.getTime() && holiday.endAt?.getTime() >= contract.startAt?.getTime()) {
              return sum + getOverlapPeriodTime(holiday.startAt, holiday.endAt, contract.startAt, contract.endAt || endDate, startDate, endDate)
            }
            else return sum
          }, 0)
          const standardInContract = getOverlapPeriodTime(contract.startAt, contract.endAt || endDate, startDate, endDate);
          standardOfUser += standardInContract - totalHolidayInContract;
        }
        const unallocated = standardOfUser - totalEffortOfUser - leavesDay;
        totalUnAllocation += unallocated;
        //trường hợp sai số do chia,unallocated ~ 0
        if (unallocated > 0.01) {
          sum.push({
            username: allocationsOfUser.username,
            data: allocationsOfUser.data,
            leaveRequests: allocationsOfUser.leaveRequests,
            otRequests: allocationsOfUser.otRequests,
            banAt: allocationsOfUser.banAt,
            unallocated,
            rate: allocationsOfUser?.rate,
            lever: allocationsOfUser.lever,
            userId: allocationsOfUser?.userId
          })
        }
        return sum;
      }, [])
      dataRes?.sort((item1, item2) => item2?.unallocated - item1?.unallocated)
    } else if (status === AllocationStatus.UNBILL) {
      dataRes = allocationsOfUsers.reduce((sum, allocationsOfUser) => {
        const projectData = allocationsOfUser.data.reduce((sum, element) => {
          const allocationData = element.allocate.filter(allocation => {
            if (!allocation.billable) {
              const dayOfAllocation = getOverlapPeriodTime(allocation.startAt, allocation.endAt, startDate, endDate);
              const holidayInAllocate = holidays.reduce((total, holiday) => {
                if (holiday.startAt?.getTime() <= allocation.endAt?.getTime() && holiday.endAt?.getTime() >= allocation.startAt?.getTime())
                  return total + getOverlapPeriodTime(holiday.startAt, holiday.endAt, startDate, endDate, allocation.startAt, allocation.endAt)
                return total
              }, 0);
              const requestInAllocate = allocationsOfUser.leaveRequests.reduce((total, request) => {
                const days = getOverlapPeriodTime(request.startAt, request.endAt, startDate, endDate, allocation.startAt, allocation.endAt);
                if (request.partialDay === RequestPartialTypes.FULL_DAY) {
                  return total + days;
                }
                return total + days * LEAVE_HALF_DAY
              }, 0)
              totalUnBillEffort += (dayOfAllocation - holidayInAllocate - requestInAllocate) * allocation.effort
              return true;
            }
          })
          if (allocationData.length) {
            sum.push({ project: element.project, projectId: element.projectId, allocate: allocationData })
          }
          return sum
        }, [])
        for (const ot of allocationsOfUser.otRequests) {
          if (ot.reason?.code !== ReasonOTCodes.CLIENT_1_OT && ot.reason?.code !== ReasonOTCodes.CLIENT_2_OT && ot.reason?.code !== ReasonOTCodes.CLIENT_3_OT) {
            totalUnBillEffort += ot.days;
          }
        }
        if (projectData.length) {
          sum.push({
            username: allocationsOfUser.username,
            data: projectData,
            banAt: allocationsOfUser.banAt,
            leaveRequests: allocationsOfUser.leaveRequests,
            otRequests: allocationsOfUser.otRequests,
            rate: allocationsOfUser?.rate,
            lever: allocationsOfUser.lever,
            userId: allocationsOfUser?.userId
          })
        }
        return sum;
      }, [])
    }
    else {
      dataRes = allocationsOfUsers;
    }
    return {
      data: dataRes,
      total: dataRes.length,
      totalUnAllocate: totalUnAllocation?.toFixed(1),
      totalUnBill: totalUnBillEffort?.toFixed(1),
      pageCount: Math.ceil(dataRes.length / pageSize),
      page: currentPage,
      month: currentDate.getMonth() + 1,
      year: currentDate.getFullYear(),
      count: pageSize,
      holidays,
    };
  }

  async dumpAllocation() {
    let indexUser = 0;
    let indexProject = 0;
    const user = await this.userRepository.find();
    const project = await this.projectRepository.find();
    const count = await this.repo.count();
    if (count === 0) {
      for (let i = 0; i < 100; i++) {
        indexUser < user.length - 1 ? (indexUser += 1) : 0;
        indexProject < project.length - 1 ? (indexProject += 1) : 0;
        let data = allocations.map(v => ({
          ...v,
          userId: user[indexUser]['id'],
          projectId: project[indexProject]['id'],
        }));
        await this.repo.insert(data);
      }
    }
  }

  /**
     * get total effort of allocation  from start date to end date not includes sat and sun
     * @param allocation 
     * @returns total effort 
     */
  __getTotalEffort = (allocation: AllocationEntity, holidays: ConfigHolidayEntity[], contractHistories: ContractHistoryEntity[], startDate: Date, endDate: Date, requests?: RequestEntity[]) => {
    let totalDay = contractHistories.reduce((total, contractHistory) => {
      if (contractHistory.userId === allocation.userId) {
        total += getOverlapPeriodTime(allocation.startAt, allocation.endAt, startDate, endDate, contractHistory.startAt, contractHistory.endAt || endDate);
      }
      return total
    }, 0)

    let daysOfAllocation = getOverlapPeriodTime(allocation.startAt, allocation.endAt, startDate, endDate);

    const totalHoliday = holidays.reduce((total, holiday) => {
      if (holiday.startAt?.getTime() <= allocation.endAt?.getTime() && holiday.endAt?.getTime() >= allocation.startAt?.getTime())
        return total + getOverlapPeriodTime(holiday.startAt, holiday.endAt, allocation.startAt, allocation.endAt, startDate, endDate)
      else return total
    }, 0)
    let totalLeaveDays = 0;
    const contractDays = contractHistories.reduce((total, contractHistory) => {
      if
        (contractHistory.startAt?.getTime() <= allocation.endAt?.getTime() &&
        (contractHistory.endAt?.getTime() >= allocation.startAt?.getTime() || contractHistory.endAt === null) &&
        contractHistory.userId === allocation.userId
      ) {
        const holidayByContract = holidays.reduce((total, holiday) => {
          if (holiday.endAt?.getTime() >= contractHistory.startAt?.getTime())
            return total + getOverlapPeriodTime(holiday.startAt, holiday.endAt, contractHistory.startAt, contractHistory.endAt || endDate, startDate, endDate)
          else return total
        }, 0)

        const leaveDayByContract = requests?.reduce((total, request) => {
          const days = getOverlapPeriodTime(contractHistory.startAt, contractHistory.endAt || endDate, request.startAt, request.endAt, allocation.startAt, allocation.endAt)
          if (request.partialDay === RequestPartialTypes.FULL_DAY) {
            return total + days * LEAVE_FULL_DAY
          } else {
            return total + days * LEAVE_HALF_DAY
          }
        }, 0)
        if (contractHistory.status === StatusContract.COLLABORATORS) {
          total.collaborators +=
            getOverlapPeriodTime(contractHistory.startAt, contractHistory?.endAt || endDate, allocation.startAt, allocation.endAt, startDate, endDate)
            - holidayByContract - leaveDayByContract
        } else {
          total.other +=
            getOverlapPeriodTime(contractHistory.startAt, contractHistory?.endAt || endDate, allocation.startAt, allocation.endAt, startDate, endDate) -
            holidayByContract - leaveDayByContract
        }
        totalLeaveDays += leaveDayByContract;
      }

      return total
    }, { collaborators: 0, other: 0 })
    const totalEffort = totalDay - totalHoliday - totalLeaveDays >= 0 ? (totalDay - totalHoliday - totalLeaveDays) * allocation.effort : 0
    const employeeEffort = contractDays.other * allocation.effort;
    const collaboratorEffort = contractDays.collaborators * allocation.effort;
    const totalNotByContract = (daysOfAllocation - totalHoliday) * allocation.effort
    return {
      totalEffort,
      employeeEffort,
      collaboratorEffort,
      totalLeaveDays,
      totalNotByContract
    };
  }
  /**
   * @returns list ResourceAllocation group by department
   */
  async _getResourceAllocationDepartment(startDate: Date, endDate: Date, filter: DepartmentEntity) {
    const timeFilter = {
      endAt: MoreThanOrEqual(startDate),
      startAt: LessThanOrEqual(endDate),
    }
    const departments = await this.departmentRepository.find({ relations: ['users', 'company'], where: filter, order: { name: 'ASC' } });
    const allocations = await this.repo.find({ where: { ...timeFilter, project: { code: Not(In(projectDailyCodes)) } }, relations: ['project'] });
    const holidays = await this.ConfigHolidayRepository.find({ where: timeFilter });
    const projects = await this.projectRepository.find({});
    const budgetPlans = await this.budgetPlanRepository.find({isActive:true});
    const contractHistories = await this.contractHistoryRepository.find({
      where: [
        { ...timeFilter, isActive: true },
        { startAt: LessThanOrEqual(endDate), endAt: null, isActive: true }
      ],
    })

    const requests = await this.requestRepository.find({
      where: {
        ...timeFilter,
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason']
    });
    const ranks = await this.rankRepository.find();
    const __getUserInDepartment = (userId: string, department: DepartmentEntity) => department.users?.find((user) => user.id === userId);

    const totalHolidays = holidays.reduce((total, holiday) => {
      if (holiday.startAt?.getTime() <= endDate.getTime() && holiday.endAt?.getTime() >= startDate?.getTime())
        return total + getOverlapPeriodTime(holiday.startAt, holiday.endAt, startDate, endDate)
      else return total
    }, 0)

    const standard = (differenceInBusinessDays(add(endDate, { days: 1 }), startDate) - totalHolidays);

    const res = departments?.map((department, index) => {
      const name = department.name;
      let company = department.company?.name;
      let employee = 0;
      let contractor = 0;
      let total = 0;
      let totalByRate = 0;
      let allocated = 0;
      let ot = 0;
      let collaboratorsLeave = 0;
      let probationaryAndOfficialStaffLeave = 0;
      let standardInProject = 0;
      let totalBudget =0;

      for (const project of projects) {
        if (project.departmentId === department.id) {
          for (const budgetPlan of budgetPlans) {
            if (budgetPlan?.projectId === project?.id) {
              const isInPeriod = budgetPlan?.time?.getMonth() + budgetPlan?.time?.getFullYear() >= startDate?.getMonth() + startDate?.getFullYear() &&
                budgetPlan?.time?.getMonth() + budgetPlan?.time?.getFullYear() <= endDate?.getMonth() + endDate?.getFullYear()
              totalBudget += isInPeriod ? budgetPlan?.effort || 0 : 0
            }
          }
        }
      }

      // số nhân sự trong phòng ban
      const personnel = department?.users?.reduce((total, user) => {
        const contractorOfUser = contractHistories.some(contractHistory => contractHistory.userId === user.id);
        if (contractorOfUser && (user.isActive || (user.banAt && new Date(user.banAt).getTime() >= startDate.getTime()))) total++;
        return total;
      }, 0)

      for (const allocation of allocations) {
        const user = __getUserInDepartment(allocation.userId, department)
        const contracts = contractHistories.filter(contractHistory => contractHistory.userId === allocation.userId)
        if (user) {
          const requestOfUser = requests.filter(request => request.type === RequestTypes.LEAVE &&
            request.reason?.code !== ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE &&
            request.userId === allocation.userId
          )
          const { totalEffort, totalNotByContract } = this.__getTotalEffort(allocation, holidays, contracts, startDate, endDate, requestOfUser);
          total += totalNotByContract;
          totalByRate += totalNotByContract * this._getRate(ranks, user?.standard);
          allocated += totalEffort;
        }
      }

      /**
       * tính công chuẩn của user
       * số ngày nghỉ
       * số ngày ot
       */
      for (const user of department.users) {
        if (user.isActive || (user.banAt && new Date(user.banAt).getTime() >= startDate.getTime())) {

          /**
           * tính ngày nghỉ,ot
           */
          const request = requests.reduce((total, request) => {
            if (request.userId === user.id) {
              if (request.type === RequestTypes.LEAVE && request.reason?.code !== ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE
                && !holidays.some(holiday => request.startAt?.getTime() >= holiday.startAt?.getTime() && request.endAt?.getTime() <= holiday.endAt?.getTime())) {
                const leaveDiff = differenceInBusinessDays(add(request.endAt, { days: 1 }), request.startAt)
                const leaveAverage = leaveDiff !== 0 ? request.days / leaveDiff : 0
                const contractRequest = contractHistories.reduce((sum, contractHistory) => {
                  if (contractHistory.userId === request.userId) {
                    const totalDays = getOverlapPeriodTime(contractHistory.startAt, contractHistory.endAt || request.endAt, request.startAt, request.endAt);
                    contractHistory.status === StatusContract.COLLABORATORS ? sum.collaborators += (totalDays * leaveAverage) : sum.other += (totalDays * leaveAverage)
                  }
                  return sum;
                }, { collaborators: 0, other: 0 })
                total.leaveCollaborators += contractRequest.collaborators;
                total.leaveOther += contractRequest.other;
              } else if (request.type === RequestTypes.OT) {
                total.ot += request?.days
              }
            }
            return total
          }, { leaveCollaborators: 0, leaveOther: 0, ot: 0 })

          //tính công theo hợp đồng
          const contract = contractHistories.reduce((total, contractHistory) => {
            if (contractHistory.userId === user.id) {
              const overlapDay = getOverlapPeriodTime(contractHistory.startAt, contractHistory.endAt || endDate, startDate, endDate);
              const totalHolidayInContract = holidays.reduce((sum, holiday) => {
                if (holiday.startAt?.getTime() <= endDate.getTime() && holiday.endAt?.getTime() >= contractHistory.startAt?.getTime()) {
                  return sum + getOverlapPeriodTime(holiday.startAt, holiday.endAt, contractHistory.startAt, contractHistory.endAt || endDate, startDate, endDate)
                } else return sum
              }, 0)

              if (contractHistory.status === StatusContract.COLLABORATORS) {
                total.collaborator += overlapDay - totalHolidayInContract;
              } else {
                total.probationaryAndOfficial += overlapDay - totalHolidayInContract;
              }
              standardInProject += overlapDay - totalHolidayInContract;
            }
            return total;
          }, { collaborator: 0, probationaryAndOfficial: 0 })

          ot += request.ot;
          collaboratorsLeave += request.leaveCollaborators;
          probationaryAndOfficialStaffLeave += request.leaveOther;
          employee += contract.probationaryAndOfficial;
          contractor += contract.collaborator;
        }
      }
      /**
       * công thức tính:
       * employee : công nhân viên chính thức + công thử việc + ot - ngày nghỉ
       * contractor: công cộng tác viên - ngày nghỉ (cộng tác viên không có ot)
       * allocated: công được allocate + ot
       * unAllocate: công chuẩn - allocated
       * billable: số công được allocated là billable
       * unBillable: số công được allocated là unbillable và unallocated
       */

      const leaves = probationaryAndOfficialStaffLeave + collaboratorsLeave;
      let unAllocate = standardInProject - allocated - leaves;
      allocated = allocated + ot;
      employee = employee + ot - probationaryAndOfficialStaffLeave;
      contractor = contractor - collaboratorsLeave;
      //vì totalBudget là man/month => totalBudget theo man/day = avg * days = (totalBudget/diffMonth) *standard
      const diffMonth =  differenceInMonths(endDate,startDate) +1;
      const ee = (total + ot - leaves) === 0 ? 0 : (totalBudget*standard/diffMonth + ot - leaves) * 100 / (total + ot - leaves);

      const getManMonth = (effort: number, standard: number) => {
        if (standard === 0) return '0.0';
        return (effort / standard).toFixed(1)
      }
      return {
        id: department.id,
        company,
        name,
        personnel,
        ot: ot.toFixed(1),
        leaves: leaves.toFixed(1),
        employee: getManMonth(employee, standard),
        contractor: getManMonth(contractor, standard),
        total: getManMonth(total, standard),
        totalByRate: getManMonth(totalByRate, standard),
        allocated: getManMonth(allocated, standard),
        unAllocate: getManMonth(unAllocate, standard),
        ee: ee.toFixed(1),
        index,
      }
    })
    return res
  }
  _getRate(ranks: RanksEntity[], level: string,) {
    return ranks?.find(rank => rank.name === level)?.rate ?? 0
  }
  async _getResourceAllocationProject(startDate: Date, endDate: Date, filter: any) {
    const timeFilter = {
      endAt: MoreThanOrEqual(startDate),
      startAt: LessThanOrEqual(endDate),
    }
    const ranks = await this.rankRepository.find();
    const budgetPlans = await this.budgetPlanRepository.find({ isActive: true })

    const projects = await this.projectRepository.find({
      where: { ...timeFilter, ...filter, code: Not(In(projectDailyCodes)) },
      order: { title: 'ASC' }, relations: ['userProjects', 'department'],
    });
    const allocations = await this.repo.find({ where: timeFilter, relations: ['user'] });
    const holidays = await this.ConfigHolidayRepository.find({ where: timeFilter });
    const contractHistories = await this.contractHistoryRepository.find({
      where: [
        { ...timeFilter, isActive: true },
        { startAt: LessThanOrEqual(endDate), endAt: null, isActive: true }
      ],
    })

    const requests = await this.requestRepository.find({
      where: {
        ...timeFilter,
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason']
    });

    const totalHolidays = holidays.reduce((total, holiday) => {
      if (holiday.startAt?.getTime() <= endDate.getTime() && holiday.endAt?.getTime() >= startDate?.getTime())
        return total + getOverlapPeriodTime(holiday.startAt, holiday.endAt, startDate, endDate)
      else return total
    }, 0)

    const standard = (differenceInBusinessDays(add(endDate, { days: 1 }), startDate) - totalHolidays);

    const diffMonth = differenceInMonths(endDate,startDate) +1;

    const res = projects.map(project => {
      let employee = 0;
      let contractor = 0;
      let total = 0;
      let totalByRate = 0;
      let allocated = 0;
      const totalBudget = budgetPlans.reduce((total, budgetPlan) => {
        const isInPeriod = (budgetPlan?.time?.getMonth() >= startDate?.getMonth() &&  budgetPlan?.time?.getFullYear() === startDate?.getFullYear()) &&
        (budgetPlan?.time?.getMonth() <= endDate?.getMonth() && budgetPlan?.time?.getFullYear() === endDate?.getFullYear())
        if (budgetPlan?.projectId === project?.id && isInPeriod) {
          total += budgetPlan?.effort ?? 0
        }
        return total;
      }, 0)
      for (const allocation of allocations) {
        if (allocation.projectId === project.id) {
          const contracts = contractHistories.filter(contractHistory => contractHistory.userId === allocation.userId)
          const { totalEffort, employeeEffort, collaboratorEffort, totalNotByContract } = this.__getTotalEffort(allocation, holidays, contracts, startDate, endDate, []);
          total += totalNotByContract;
          totalByRate += totalNotByContract * this._getRate(ranks, allocation?.user?.standard);
          employee += employeeEffort;
          contractor += collaboratorEffort;
          allocated += totalEffort;
        }
      }

      const request = requests.reduce((total, request) => {
        if (request.projectId === project.id) {
          if (request.type === RequestTypes.LEAVE && request.reason?.code !== ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE) {
            const leaveDiff = differenceInBusinessDays(add(request.endAt, { days: 1 }), request.startAt)
            const leaveAverage = leaveDiff === 0 ? 0 : request.days / leaveDiff
            const contractRequest = contractHistories.reduce((sum, contractHistory) => {
              if (contractHistory.userId === request.userId) {
                const totalDays = getOverlapPeriodTime(contractHistory.startAt, contractHistory.endAt || request.endAt, request.startAt, request.endAt);
                if (contractHistory.status === StatusContract.COLLABORATORS)
                  sum.collaborators += (totalDays * leaveAverage)
                else
                  sum.other += (totalDays * leaveAverage)
              }
              return sum;
            }, { collaborators: 0, other: 0 })

            total.leaveCollaborators += contractRequest.collaborators;
            total.leaveOther += contractRequest.other;
          } else if (request.type === RequestTypes.OT) {
            total.ot += request.days;
          }
        }
        return total
      }, { leaveCollaborators: 0, leaveOther: 0, ot: 0 })

      const ot = request.ot;
      const leaves = request.leaveCollaborators + request.leaveOther;
      employee = employee + ot;
      const personnel = project.userProjects.length;
      allocated = allocated + ot;
      const ee = total + ot - leaves !== 0 ? (totalBudget * standard/diffMonth + ot - leaves) * 100 / (totalByRate + ot - leaves) : 0;

      const getAvg = (current:number,standard:number) =>{
        if(standard ===0) return "0.0";
        return(current / standard).toFixed(1)
      }
      return {
        projectId: project.id,
        name: project.code,
        personnel,
        ot: (ot).toFixed(1),
        leaves: (request.leaveCollaborators + request.leaveOther).toFixed(1),
        employee: getAvg(employee, standard),
        contractor: getAvg(contractor, standard),
        total: getAvg(total, standard),
        totalByRate: getAvg(totalByRate, standard),
        allocated: getAvg(allocated, standard),
        ee: ee.toFixed(1)
      }
    })

    return res
  }
  async getResourceAllocation(param: {
    typeTable: string; typeDate: 'month' | 'year'; date: string; company: string;
    department: string; project: string; viewDetail: string
  }) {
    const { typeTable, typeDate, date, company, department, project, viewDetail } = param;

    const currentDate = new Date(date);
    let startDate: Date;
    let endDate: Date;
    const departmentFilter: DepartmentEntity = {};
    const projectFilter = {} as ProjectEntity;

    //setup time filter by param
    if (typeDate == 'month') {
      startDate = startOfMonth(currentDate)
      endDate = endOfMonth(currentDate)
    } else {
      startDate = startOfYear(currentDate)
      endDate = endOfYear(currentDate)
    }

    //setup department filter
    if (company !== 'all') {
      departmentFilter.companyId = company;
    }
    if (department !== 'all') {
      departmentFilter.code = department;
    }

    projectFilter.department = departmentFilter;

    //setup project filter
    if (project !== 'all') {
      projectFilter.id = project
    }

    if (viewDetail && typeDate === 'year') {
      let res = []
      let timelines: Date[];
      if (viewDetail === 'quarter') {
        timelines = eachQuarterOfInterval({ start: startDate, end: endDate })
      } else if (viewDetail === 'month') {
        timelines = eachMonthOfInterval({ start: startDate, end: endDate })
      } else {
        timelines = eachWeekOfInterval({ start: startDate, end: endDate })
      }

      let i = 0;
      for (let currentDate of timelines) {
        let start: Date;
        let end: Date;
        if (viewDetail === 'quarter') {
          start = startOfQuarter(currentDate)
          end = endOfQuarter(currentDate)
        } else if (viewDetail === 'month') {
          start = startOfMonth(currentDate)
          end = endOfMonth(currentDate)
        } else {
          start = startOfWeek(currentDate)
          end = endOfWeek(currentDate)
        }

        let resourceAllocations = []
        if (typeTable === 'department') {
          resourceAllocations = await this._getResourceAllocationDepartment(start, end, departmentFilter)
        }
        else {
          resourceAllocations = await this._getResourceAllocationProject(start, end, projectFilter);
        }
        for (const resourceAllocationDepartment of resourceAllocations) {
          res.push({ ...resourceAllocationDepartment, month: i, index: i })
        }
        i++;
      }
      return res
    }
    if (typeTable === 'department') return await this._getResourceAllocationDepartment(startDate, endDate, departmentFilter)
    return await this._getResourceAllocationProject(startDate, endDate, projectFilter);
  }

  async getAllocationBillable(param: any, users: UserEntity[], listContract: ContractEntity[], listAllocate: AllocationEntity[], listRequest: RequestEntity[], listReason: ReasonEntity[]) {
    let currentDate = new Date();
    let [year, month] = param?.monthYear ? param?.monthYear.split('-') : [];
    month = month ? month : (currentDate.getMonth() + 1).toString();
    year = year ? year : (currentDate.getFullYear()).toString();
    currentDate.setMonth(parseInt(month) - 1);
    currentDate.setFullYear(parseInt(year));
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate);
    let days = differenceInDays(endDate, startDate) + 1;
    const businessDays = differenceInBusinessDays(addDays(endDate, 1), startDate);

    const listUser = users.filter(u => u?.departmentId === param?.departmentId && u?.isActive);
    const listAllocateBill = listAllocate.filter(v => v?.billable === true && (isAfter(v?.endAt, startDate) || isEqual(v?.endAt, startDate)) && isBefore(v?.startAt, endDate));
    const listAllocateUnBill = listAllocate.filter(v => v?.billable === false && (isAfter(v?.endAt, startDate) || isEqual(v?.endAt, startDate)) && isBefore(v?.startAt, endDate));
    const totalOT = await this.__getTotalOT(listUser, startDate, endDate, listRequest);
    const totalLeave = await this.__getTotalLeaveRequest(listUser, startDate, endDate, listContract, listRequest, listReason);
    const allocateBill = await this.__getAllocateBill(listAllocateBill, listUser, startDate, endDate) + totalOT;
    const allocateUnBill = await this.__getAllocateUnBill(listAllocateUnBill, listUser, startDate, endDate) + totalOT - totalLeave?.totalLeaveRequestEMP;
    const alo = await this.__getAllocateAndUnAllocate(listUser, listContract, currentDate, startDate, endDate, days, listAllocate)
    const allocateEMP = alo?.allocateEMP + totalOT - totalLeave?.totalLeaveRequestEMP;
    const allocateCON = alo?.allocateCON - totalLeave?.totalLeaveRequestCON;
    const unAllocate = alo?.unAllocate;

    return { listAllocateBill, allocateBill, allocateUnBill, allocateEMP, allocateCON, unAllocate, totalOT, totalLeave, days, businessDays, listUser };
  }

  async __getAllocateBill(listAllocateBill: AllocationEntity[], listUser: UserEntity[], startDate: Date, endDate: Date) {
    let allocateBill = 0;
    listAllocateBill.map((allocation) => {
      const isAllocate = listUser.find((u) => u?.id === allocation?.userId);
      if (isAllocate) {
        const startAllocate = isBefore(allocation?.startAt, startDate) ? startDate : allocation?.startAt;
        const endAllocate = isAfter(allocation?.endAt, endDate) ? endDate : allocation?.endAt;
        const numberAllocate = differenceInBusinessDays(addDays(endAllocate, 1), startAllocate);
        allocateBill = parseFloat((allocateBill + (numberAllocate * allocation?.effort)).toFixed(1));
      }
    })
    return allocateBill;
  }

  async __getAllocateUnBill(listAllocateUnBill: AllocationEntity[], listUser: UserEntity[], startDate: Date, endDate: Date) {
    let allocateUnBill = 0;
    listAllocateUnBill.map((allocation) => {
      const isAllocate = listUser.find((u) => u?.id === allocation?.userId);
      if (isAllocate) {
        const startAllocate = isBefore(allocation?.startAt, startDate) ? startDate : allocation?.startAt;
        const endAllocate = isAfter(allocation?.endAt, endDate) ? endDate : allocation?.endAt;
        const numberAllocate = differenceInBusinessDays(addDays(endAllocate, 1), startAllocate);
        allocateUnBill = parseFloat((allocateUnBill + (numberAllocate * allocation?.effort)).toFixed(1));
      }
    })
    return allocateUnBill;
  }

  async __getAllocateAndUnAllocate(
    listUser: UserEntity[],
    listContract: ContractEntity[],
    currentDate: Date,
    startDate: Date,
    endDate: Date,
    days: number,
    listAllocate: AllocationEntity[],
  ) {

    let allocateEMP = 0;
    let allocateCON = 0;
    let unAllocate = 0;

    const _checkAllocationInDay = (allocations: AllocationEntity[], day: Date, user: UserEntity,) => {
      const hasEffortInThisDate = (startAt, endAt) => day.getTime() >= new Date(startAt).getTime() && day.getTime() <= new Date(endAt).getTime();
      return allocations.some(allocation => hasEffortInThisDate(allocation?.startAt, allocation?.endAt) && user.id === allocation.userId);
    };

    for (const user of listUser) {
      const contract = listContract.find((contract) => contract?.id === user?.contractId)?.code;
      const isEMP = (contract && ['HDCT_1_NAM', 'HDCT_2_NAM', 'HDKXDTH'].includes(contract));
      const userAllocate = listAllocate.filter(v => v?.userId === user?.id && (isAfter(v?.endAt, startDate) || isEqual(v?.endAt, startDate)) && isBefore(v?.startAt, endDate));

      //allocate
      for (const allocate of userAllocate) {
        const startAllocate = isBefore(allocate?.startAt, startDate) ? startDate : allocate?.startAt;
        const endAllocate = isAfter(allocate?.endAt, endDate) ? endDate : allocate?.endAt;
        const numberAllocate = differenceInBusinessDays(addDays(endAllocate, 1), startAllocate);
        if (isEMP) {
          allocateEMP = parseFloat((allocateEMP + (numberAllocate * allocate?.effort)).toFixed(1));
        } else {
          allocateCON = parseFloat((allocateCON + (numberAllocate * allocate?.effort)).toFixed(1));
        }
      }

      //unAllocate
      for (let i = 1; i <= days; i++) {
        const currentDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), i, 12, 0, 0);
        const isSatOrSunday = currentDay.getDay() == 0 || currentDay.getDay() == 6;
        const isAllocationInDay = _checkAllocationInDay(userAllocate, currentDay, user);
        if (!isSatOrSunday && !isAllocationInDay && isEMP) {
          unAllocate = parseFloat((unAllocate + 1).toString());
        }
      }
    }
    return { allocateEMP, allocateCON, unAllocate };
  }

  async __getTotalOT(listUser: UserEntity[], startDate: Date, endDate: Date, listRequest: RequestEntity[]) {
    let totalOT = 0;
    const status = [RequestStatuses.APPROVED.toString(), RequestStatuses.REVIEWED.toString()];
    for (const user of listUser) {
      const otRequest = listRequest.filter(v => v?.userId === user?.id
        && status.includes(v?.status)
        && v?.type === RequestTypes.OT
        && (isAfter(v?.endAt, startDate) || isEqual(v?.endAt, startDate))
        && isBefore(v?.startAt, endDate))

      for (const ot of otRequest) {
        totalOT = parseFloat((totalOT + ot?.days).toString());
      }
    }

    return totalOT;
  }

  async __getTotalLeaveRequest(listUser: UserEntity[], startDate: Date, endDate: Date, listContract: ContractEntity[], listRequest: RequestEntity[], reasons: ReasonEntity[]) {
    const reasonsExcludeAnnualOrCompensative = reasons.filter(
      v => v?.code !== ReasonTypeLeaveCodes.ANNUAL_LEAVE && v?.code !== ReasonTypeLeaveCodes.COMPENSATIVE_LEAVE
    );
    const listIdReasons = reasonsExcludeAnnualOrCompensative.map(({ id }) => (id));
    let totalLeaveRequestEMP = 0;
    let totalLeaveRequestCON = 0;

    for (const user of listUser) {
      const leaveRequest = listRequest.filter(v => v?.userId === user?.id
        && v?.status === RequestStatuses.APPROVED
        && v?.type === RequestTypes.LEAVE
        && (isAfter(v?.endAt, startDate) || isEqual(v?.endAt, startDate))
        && isBefore(v?.startAt, endDate)
        && listIdReasons.includes(v?.reasonId));

      for (const leave of leaveRequest) {
        const contract = listContract.find((contract) => contract?.id === user?.contractId)?.code;
        const isEMP = (contract && ['HDCT_1_NAM', 'HDCT_2_NAM', 'HDKXDTH'].includes(contract));
        if (isEMP) {
          totalLeaveRequestEMP = parseFloat((totalLeaveRequestEMP + leave?.days).toString());
        } else {
          totalLeaveRequestCON = parseFloat((totalLeaveRequestCON + leave?.days).toString());
        }
      }
    }

    return { totalLeaveRequestEMP, totalLeaveRequestCON };
  }

  async create(payload: CreateAllocationDto): Promise<CreateAllocationDto> {
    try {
      let { userId, projectId, startAt, endAt, effort, billable } = payload;
      startAt = new Date(`${startAt} 00:00:00`);
      endAt = new Date(`${endAt} 23:59:59`);
      const allocations = await this.allocationRepository
        .createQueryBuilder('allocations')
        .where({ userId })
        .getMany();
      const project = await this.projectRepository.findOne({ where: { id: projectId } });
      await this.__validOutsideTimeRangeOfProject({ projectId, startAt, endAt });
      await this.__validOverlapAllocation(allocations, { startAt, endAt, effort, userId });
      return await this.repo.save({ userId, projectId, startAt, endAt, effort, billable });
    } catch (e) {
      throw new CBadRequestException(e?.response?.msg || ErrorMessages.CAN_NOT_CREATE_ALLOCATION, e?.response?.data?.length > 0 ? e?.response?.data : []);
    }
  }

  async __validOutsideTimeRangeOfProject({ projectId, startAt, endAt }) {
    // startAt between startAt && endAt Project && endAt between startAt && endAt Project && startAt < endAt
    const project = await this.projectRepository.findOne({ where: { id: projectId } });
    const payloadStartAt = new Date(startAt);
    const payloadEndAt = new Date(endAt);
    const projectStartAt = startOfDay(new Date(project?.startAt));
    const projectEndAt = endOfDay(new Date(project?.endAt));

    if (isBefore(payloadEndAt, payloadStartAt)) throw new CBadRequestException(ErrorMessages.INVALID_TIME_RANGE);
    if ((isBefore(payloadStartAt, projectStartAt) && isBefore(projectEndAt, payloadEndAt))
      || (isBefore(payloadStartAt, projectStartAt) && isBefore(payloadEndAt, projectEndAt))
      || (isBefore(projectStartAt, payloadStartAt) && isBefore(projectEndAt, payloadEndAt))
      || (isBefore(payloadStartAt, projectStartAt) && isBefore(payloadEndAt, projectStartAt))
      || (isBefore(projectEndAt, payloadEndAt) && isBefore(projectEndAt, payloadStartAt))
      || (isBefore(payloadStartAt, projectStartAt) && isEqual(payloadEndAt, projectEndAt))
      || (isBefore(projectEndAt, payloadEndAt) && isEqual(payloadStartAt, projectStartAt))
    ) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_ALLOCATION_ERROR_TIME_RANGE);
    }
  }

  async _hasAllocationExist(id: string) {
    const allocation = await this.repo.findOne({ where: { id } });
    if (!allocation) {
      throw new CBadRequestException(ErrorMessages.NOT_FOUND_CHANNEL);
    }
    return allocation;
  }
  async _validOverLapRequestOnUpdate(allocateId: string, startAt: Date, endAt: Date) {
    const errorRequests = [];
    const allocation = await this.repo.findOne({ where: { id: allocateId } });
    const leavesOfUserInAllocate = await this.requestRepository.find({
      where: {
        projectId: allocation?.projectId,
        userId: allocation?.userId,
        startAt: LessThanOrEqual(allocation?.endAt),
        endAt: MoreThanOrEqual(allocation?.startAt),
        type: RequestTypes.LEAVE,
        status: RequestStatuses.APPROVED,
      }
    })
    for (const request of leavesOfUserInAllocate) {
      if (!(request?.startAt.getTime() >= startAt.getTime() && request?.endAt.getTime() <= endAt.getTime())) {
        errorRequests.push(request);
      }
    }
    if (errorRequests.length > 0) throw new CBadRequestException(ErrorMessages.CAN_NOT_UPDATE_ALLOCATE_WHEN_HAVE_LEAVES, [])
  }

  async _validOverLapRequestOnDelete(allocation: AllocationEntity) {
    const leavesOfUserInAllocate = await this.requestRepository.find({
      where: {
        projectId: allocation.projectId,
        userId: allocation.userId,
        startAt: LessThanOrEqual(allocation.endAt),
        endAt: MoreThanOrEqual(allocation.startAt),
        type: RequestTypes.LEAVE,
        status: RequestStatuses.APPROVED,
      }
    })
    if (leavesOfUserInAllocate.length > 0) throw new CBadRequestException(ErrorMessages.CAN_NOT_UPDATE_ALLOCATE_WHEN_HAVE_LEAVES, [])
  }

  async update(id: string, payload: UpdateAllocationDto): Promise<UpdateAllocationDto> {

    try {
      await this._hasAllocationExist(id);
      const { userId, projectId, effort, billable } = payload;
      let { startAt, endAt } = payload;
      startAt = new Date(`${startAt.toString().split(' ')[0]} 00:00:00`);
      endAt = new Date(`${endAt.toString().split(' ')[0]} 23:59:59`);
      await this._validOverLapRequestOnUpdate(id, startAt, endAt)
      const allocationsDB = await this.repo
        .createQueryBuilder('allocations')
        .where({ userId })
        .getMany();
      await this.__validOutsideTimeRangeOfProject({ projectId, startAt, endAt });
      const allocations = allocationsDB.filter(allocation => allocation.id != id);
      await this.__validOverlapAllocation(allocations, { startAt, endAt, effort, userId });

      return await this.repo.save({ userId, projectId, startAt, endAt, effort, id, billable });
    } catch (e) {
      throw new CBadRequestException(e?.response?.msg || ErrorMessages.CAN_NOT_UPDATE_ALLOCATION, e?.response?.data?.length > 0 ? e?.response?.data : []);
    }
  }

  async __validOverlapAllocation(allocations: AllocationEntity[], { startAt, endAt, effort, userId }) {
    if (allocations && allocations?.length > 0) {
      const date = new Date();
      const nextYear = date.setFullYear(date.getFullYear() + 1);
      const dataDatesFromNowToDayEndYear = fetchDatesInRangeTime({ startAt: startOfYear(new Date()), endAt: endOfYear(nextYear) })

      const __isSameDay = (date: Date, compareDate: Date) => date.getDate() === compareDate.getDate() && date.getMonth() === compareDate.getMonth() && date.getFullYear() === compareDate.getFullYear()
      allocations.forEach((allocation: AllocationEntity) => {
        const rangeTimes = fetchDatesInRangeTime({ startAt: allocation?.startAt, endAt: allocation?.endAt }, allocation?.effort);
        for (let i = 0; i < dataDatesFromNowToDayEndYear.length; i++) {
          const date = rangeTimes.find(rt => __isSameDay(rt?.date, dataDatesFromNowToDayEndYear[i]?.date));
          if (date && date?.effort) {
            dataDatesFromNowToDayEndYear[i].effort = parseFloat(dataDatesFromNowToDayEndYear[i]?.effort + date?.effort)
          }
        }
      });

      const dataCreateAllocationRangeTimes = fetchDatesInRangeTime({ startAt: new Date(startAt), endAt: new Date(endAt) }, effort);
      const rs = await this.updateUnAllocation(dataDatesFromNowToDayEndYear, dataCreateAllocationRangeTimes, userId);

      const overlapDates = rs.filter(dd => Number(dd?.effort?.toFixed(2)) > 1)
      if (overlapDates && overlapDates?.length > 0) {
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_ALLOCATION_INVALID_OVERLAP, overlapDates);
      }
    } else {
      const date = new Date();
      const nextYear = date.setFullYear(date.getFullYear() + 1);
      const dataDatesFromNowToDayEndYear = fetchDatesInRangeTime({ startAt: startOfYear(new Date()), endAt: endOfYear(nextYear) })
      const dataCreateAllocationRangeTimes = fetchDatesInRangeTime({ startAt: new Date(startAt), endAt: new Date(endAt) }, effort);

      const rs = this.updateUnAllocation(dataDatesFromNowToDayEndYear, dataCreateAllocationRangeTimes, userId);
    }
  }

  async __getAllocationInProject() {
    const projects = await this.projectRepository.find({ where: { status: Not([ProjectStatuses.CLOSED]) } });
    const allocations = await this.allocationRepository.find();
    const raws = [];
    projects.forEach(project => {
      const dataAllocations = allocations.filter(v => v?.projectId === project?.id)
      if (dataAllocations && dataAllocations?.length > 0) {
        const dataDatesFromNowToDayEndYear = fetchDatesInRangeTime({ startAt: startOfYear(new Date()), endAt: endOfYear(new Date()) });
        const __isSameDay = (date: Date, compareDate: Date) => date.getDate() === compareDate.getDate() && date.getMonth() === compareDate.getMonth() && date.getFullYear() === compareDate.getFullYear()
        dataAllocations.forEach((allocation: AllocationEntity) => {
          const rangeTimes = fetchDatesInRangeTime({ startAt: allocation?.startAt, endAt: allocation?.endAt }, allocation?.effort);
          for (let i = 0; i < dataDatesFromNowToDayEndYear.length; i++) {
            const data = rangeTimes.find(rt => __isSameDay(rt?.date, dataDatesFromNowToDayEndYear[i]?.date));
            if (data && data?.effort) {
              dataDatesFromNowToDayEndYear[i].effort = parseFloat(dataDatesFromNowToDayEndYear[i]?.effort + data?.effort)
            }
          }
        });
        raws.push({ code: project?.code, id: project?.id, dataDatesFromNowToDayEndYear });
      }
    })

    raws.forEach(raw => {
      const monthPerYear = [];
      raw?.dataDatesFromNowToDayEndYear.forEach(ddn => {
        const month = new Date(ddn?.date).getMonth() + 1
        const year = new Date(ddn?.date).getFullYear()
        const monthOfYear = monthPerYear.find(mpy => mpy?.month === month && mpy?.year === year)
        if (!monthOfYear?.month && !monthOfYear?.year) {
          monthPerYear.push({ month, year, data: [] })
        }
        monthPerYear.find(v => v?.month === month && v?.year === year)?.data.push(ddn)
      })
      raw.monthPerYear = monthPerYear
    })
    return raws;
  }

  async updateUnAllocation(dataDatesFromNowToDayEndYear, dataCreateAllocationRangeTimes, userId) {
    const __isSameDay = (date: Date, compareDate: Date) => date.getDate() === compareDate.getDate() && date.getMonth() === compareDate.getMonth() && date.getFullYear() === compareDate.getFullYear()
    dataDatesFromNowToDayEndYear.forEach(da => {
      const date = dataCreateAllocationRangeTimes.find(rt => __isSameDay(rt?.date, da?.date));
      if (date && date?.effort) {
        da.effort = parseFloat(da?.effort + date?.effort)
      }
    })

    const monthPerYear = [];
    dataDatesFromNowToDayEndYear.forEach(ddn => {
      const month = new Date(ddn?.date).getMonth() + 1
      const year = new Date(ddn?.date).getFullYear()
      const monthOfYear = monthPerYear.find(mpy => mpy?.month === month && mpy?.year === year)
      if (!monthOfYear?.month && !monthOfYear?.year) {
        monthPerYear.push({ month, year, data: [] })
      }
      monthPerYear.find(v => v?.month === month && v?.year === year)?.data.push(ddn)
    })

    monthPerYear.forEach(async mpy => {
      const { month, year, data } = mpy
      if (month && year && userId) {
        const unAllocation = await this.unAllocationRepository.findOne({ where: { month, year, userId } })
        const isOverlapEffort: boolean = data.some(d => d && d?.effort < 1)
        if (isOverlapEffort && !unAllocation && !unAllocation?.id) {
          await this.unAllocationRepository.save({ userId, month, year })
        } else if (!isOverlapEffort && unAllocation && unAllocation?.id) {
          await this.unAllocationRepository.delete({ id: unAllocation?.id, month, year })
        }
      }
    })
    return dataDatesFromNowToDayEndYear;
  }

  async delete(id: string) {
    try {
      const allocation = await this._hasAllocationExist(id);
      await this._validOverLapRequestOnDelete(allocation)
      return await this.repo.delete(id);
    } catch (error) {
      throw new CBadRequestException(error?.response?.msg || ErrorMessages.CAN_NOT_DELETE_ALLOCATION);
    }
  }

  async _getAllocationInMonth(startDate: Date, endDate: Date) {
    const allocations = await this.repo.find({
      where: {
        endAt: MoreThanOrEqual(startDate),
        startAt: LessThan(endDate),
        project: { deletedAt: null },
      },
      relations: ['user', 'project'],
      order: { userId: 'ASC', projectId: 'ASC' },
    });

    return allocations;
  }

  _checkHoliday = (holidays: ConfigHolidayEntity[], day: Date) => {
    let check = false;
    holidays.forEach(holiday => {
      const isHoliday = holiday.startAt.getTime() <= day.getTime() && holiday.endAt.getTime() >= day.getTime();
      if (isHoliday) check = isHoliday;
    })
    return check;
  }

  async _addSheetAllocation(sheet: Worksheet, startDate: Date, endDate: Date) {
    const currentDate = startDate;
    const timeFilter = {
      endAt: MoreThanOrEqual(startDate),
      startAt: LessThanOrEqual(endDate),
    }
    const allocations = await this._getAllocationInMonth(startDate, endDate);
    const numberOfDay = differenceInDays(endDate, startDate) + 1;
    const users = await this.userRepository.find({
      where: [
        { isActive: true },
        { isActive: false, banAt: MoreThanOrEqual(startDate) }
      ],
      relations: ['contractHistory']
    });
    const contractHistory = await this.contractHistoryRepository.find({
      where: [
        { ...timeFilter, isActive: true },
        { startAt: LessThanOrEqual(endDate), endAt: null, isActive: true }
      ],
    });
    const requests = await this.requestRepository.find({ where: { ...timeFilter, status: RequestStatuses.APPROVED }, relations: ['project', 'user'] });
    const projects = await this.projectRepository.find({ relations: ['customer'] })
    const holidays = await this.ConfigHolidayRepository.find(timeFilter);
    const departments = await this.departmentRepository.find();
    const customers = await this.customerRepository.find();
    const requestOTs = await this.requestRepository.find({ where: { ...timeFilter, type: RequestTypes.OT, status: RequestStatuses.APPROVED }, relations: ['project', 'user'] })
    const getColumnDays = (day: number) => {
      const days = Array.from(Array(day).keys());
      const columnDays = days.map(day => ({
        header: `D${day + 1}`,
        key: `d${day + 1}`,
      }));
      return columnDays;
    };
    sheet.columns = [
      { header: 'Account', key: 'account' },
      { header: 'Project', key: 'project' },
      { header: 'Dept', key: 'dept' },
      { header: 'Customer', key: 'customer' },
      { header: 'Period', key: 'period' },
      { header: 'Billable', key: 'billable' },
      { header: 'Type', key: 'type' },
      { header: 'OT', key: 'ot' },
      ...getColumnDays(numberOfDay),
      { header: 'Total', key: 'total' }
    ];

    sheet.getColumn(1).width = 15;
    sheet.getColumn(2).width = 20;
    sheet.getColumn(3).width = 15;
    sheet.getColumn(4).width = 15;
    sheet.getColumn(5).width = 15;
    sheet.getColumn(6).width = 15;
    sheet.getColumn(7).width = 15;

    /*
     * check current day of user in any allocation
     */
    const _checkAllocationInDay = (allocations: AllocationEntity[], day: Date, user: UserEntity,) => {
      const hasEffortInThisDate = (startAt, endAt) => day.getTime() >= new Date(startAt).getTime() && day.getTime() <= new Date(endAt).getTime();
      return allocations.some(allocation => hasEffortInThisDate(allocation?.startAt, allocation?.endAt) && user.id === allocation.userId && allocation.effort > 0);
    };

    const getLeaveInDay = (requests: RequestEntity[], day: Date) => {
      let leaveDay = 0;
      for (const leaveRequest of requests) {
        if ((isSameDay(leaveRequest?.startAt, day) || isSameDay(leaveRequest?.endAt, day) || (isBefore(leaveRequest?.startAt, day) && isBefore(day, leaveRequest?.endAt)))) {
          leaveDay += leaveRequest?.partialDay === RequestPartialTypes.FULL_DAY ? LEAVE_FULL_DAY : LEAVE_HALF_DAY;
        }
      }
      return leaveDay;
    }

    const getOTInDay = (requests: RequestEntity[], day: Date) => {
      let otDay = 0;
      for (const otRequest of requests) {
        if (isSameDay(otRequest?.startAt, day)) {
          otDay += otRequest?.days;
        }
      }
      return otDay;
    }

    /**
     * get data Allocation in a user's project for the month(d1->d31)
     * if sat or sun data = 0
     * if has Leave request in today data = 0
     * if has Allocation in to day data = effort
     * else data = 0
     */
    const addDataAllocation = (allocation: AllocationEntity, day: number) => {
      const data = {};
      for (let i = 1; i <= day; i++) {
        const currentDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), i, 12, 0, 0);
        const isSatOrSunday = currentDay.getDay() == DayOfWeek.SUN || currentDay.getDay() == DayOfWeek.SAT;
        const hasEffortInToDay = currentDay.getTime() >= new Date(allocation?.startAt).getTime() && currentDay.getTime() <= new Date(allocation?.endAt).getTime();
        const isHoliday = this._checkHoliday(holidays, currentDay);
        data[`d${i}`] = hasEffortInToDay && !isSatOrSunday && !isHoliday ? allocation?.effort : 0;
        if (isHoliday) {
          const holiday = holidays.find(v => v?.startAt.getTime() <= currentDay.getTime() && v?.endAt.getTime() >= currentDay.getTime())
          data[`d${i}`] = holiday?.description;
        }
      }
      return data;
    };

    /**
     * if user has not any allocation
     * get Data allcation in project daily of user for the month(d1->d31)
     * if sat or sun: data = 0
     * if has Leave request in today: full_day: Data = 0,  half day: data = effort*0.5
     * else data = 1
     */

    const addDataAllocationInDailyProject = (allocations: AllocationEntity[], user: UserEntity, day: number, autoFill?: boolean) => {
      const data = {};
      for (let i = 1; i <= day; i++) {
        const currentDay = startOfDay(new Date(currentDate.getFullYear(), currentDate.getMonth(), i, 12, 0, 0));
        const isSatOrSunday = currentDay.getDay() == 0 || currentDay.getDay() == 6;
        const isAllocationInDay = _checkAllocationInDay(allocations, currentDay, user);
        const isHoliday = this._checkHoliday(holidays, currentDay);
        const isBanAt = user.banAt && new Date(user?.banAt).getTime() < currentDay.getTime();
        const isInContract = user?.contractHistory?.some(v => v?.startAt && (isSameDay(new Date(v?.startAt), currentDay) || isBefore(v?.startAt?.getTime(), currentDay?.getTime())) && (!v?.endAt || isBefore(currentDay?.getTime(), v?.endAt?.getTime())))
        data[`d${i}`] = isSatOrSunday || isAllocationInDay || isHoliday || isBanAt || !isInContract || autoFill ? 0 : 1;
        if (isHoliday) {
          const holiday = holidays.find(v => v?.startAt.getTime() <= currentDay.getTime() && v?.endAt.getTime() >= currentDay.getTime())
          data[`d${i}`] = holiday?.description;
        }
      }
      return data;
    };

    const addDataDailyLeave = (leaveRequests: RequestEntity[], user: UserEntity, day: number) => {
      const data = {};
      for (let i = 1; i <= day; i++) {
        const currentDay = startOfDay(new Date(currentDate.getFullYear(), currentDate.getMonth(), i, 12, 0, 0));
        const leaveDay = getLeaveInDay(leaveRequests, currentDay)
        const isSatOrSunday = currentDay.getDay() == 0 || currentDay.getDay() == 6;
        const isHoliday = this._checkHoliday(holidays, currentDay);
        const isBanAt = user?.banAt && new Date(user?.banAt).getTime() < currentDay.getTime();
        const isInContract = user?.contractHistory?.some(v => v?.startAt && (isSameDay(new Date(v?.startAt), currentDay) || isBefore(v?.startAt?.getTime(), currentDay?.getTime())) && (!v?.endAt || isBefore(currentDay?.getTime(), v?.endAt?.getTime())))
        data[`d${i}`] = isSatOrSunday || isHoliday || isBanAt || !isInContract ? 0 : leaveDay;
      }
      return data;
    }

    const addDataOT = (leaveRequests: RequestEntity[], user: UserEntity, day: number) => {
      const data = {};
      for (let i = 1; i <= day; i++) {
        const currentDay = startOfDay(new Date(currentDate.getFullYear(), currentDate.getMonth(), i, 12, 0, 0));
        const leaveDay = getOTInDay(leaveRequests, currentDay)
        const isSatOrSunday = currentDay.getDay() == 0 || currentDay.getDay() == 6;
        const isHoliday = this._checkHoliday(holidays, currentDay);
        const isBanAt = user?.banAt && new Date(user?.banAt).getTime() < currentDay.getTime();
        const isInContract = user?.contractHistory?.some(v => v?.startAt && (isSameDay(new Date(v?.startAt), currentDay) || isBefore(v?.startAt?.getTime(), currentDay?.getTime())) && (!v?.endAt || isBefore(currentDay?.getTime(), v?.endAt?.getTime())))
        data[`d${i}`] = isSatOrSunday || isHoliday || isBanAt || !isInContract ? 0 : leaveDay;
      }
      return data;
    }

    const rows = [];
    const otInAllocation: RequestEntity[] = [];
    const otOther = [];
    for (const allocation of allocations) {
      if (allocation.effort) {
        let department = departments.find(v => v?.id === allocation?.user?.departmentId)
        let customer = customers.find(v => v?.id === allocation?.project?.customerId)
        const listAllocationInMonth = addDataAllocation(allocation, numberOfDay);
        const arrEffort = Object.values(listAllocationInMonth).filter(v => typeof v === 'number');
        const reducerTotalEffort = (accumulator: number, item: number) => {
          return accumulator + item;
        };
        const totalEffort = arrEffort.reduce(reducerTotalEffort, 0);
        const ot = requestOTs.reduce((sum, request) => {
          const hasOTInAllocation = request.projectId === allocation.projectId && request.userId === allocation.userId
          if (hasOTInAllocation) {
            otInAllocation.push(request);
            return sum += request.days;
          }
          return sum;
        }, 0)
        rows.push({
          account: allocation?.user?.username,
          project: allocation?.project?.code,
          dept: department?.code,
          customer: customer?.name,
          period: currentDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
          }),
          billable: allocation.billable ? 'billable' : 'unbillable',
          type: allocation?.user?.position,
          ot: ot,
          ...listAllocationInMonth,
          total: totalEffort,
        });
      }
    }

    for (const requestOT of requestOTs) {
      const existInAllocation = otInAllocation.some(ot => ot.id === requestOT.id)
      if (!existInAllocation) {
        const department = departments.find(v => v?.id === requestOT?.user?.departmentId)
        const customer = customers.find(v => v?.id === requestOT?.project?.customerId)
        const index = otOther.findIndex(row => row.account === requestOT?.user?.username && requestOT?.project?.code)
        if (index !== -1) {
          otOther[index].ot += requestOT.days;
        } else {
          otOther.push({
            account: requestOT?.user?.username,
            project: requestOT?.project?.code,
            dept: department.code,
            customer: customer.name,
            period: currentDate.toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
            }),
            billable: 'unbillable',
            type: requestOT?.user?.position,
            ot: requestOT.days,
            ...addDataAllocationInDailyProject([], requestOT?.user, numberOfDay, true),
            total: 0,
          })
        }
      }
    }
    rows.push(...otOther)
    //add data project daily if yes
    users.forEach(user => {
      const department = departments.find(v => v?.id === user?.departmentId)
      const isContractHistory = user.contractHistory?.some(contractHistory =>
        contractHistory.isActive && !!getOverlapPeriodTime(contractHistory.startAt, contractHistory.endAt || endDate, startDate, endDate))
      const allocationOfUser = allocations.filter(allocation => allocation.effort > 0 && allocation.userId === user.id);
      const userLeaves = requests.reduce((list, request) => {
        if (request?.userId === user?.id && request?.type === RequestTypes.LEAVE) {
          const requestByProject = list.find(v => v?.projectId === request?.projectId);
          if (requestByProject) {
            requestByProject?.requests.push(request);
          } else {
            list.push({ projectId: request?.projectId, requests: [request] })
          }
        }
        return list
      }, [])

      for (const userLeave of userLeaves) {
        const project = projects.find(v => v?.id === userLeave?.projectId);
        const customer = customers.find(v => project?.customerId === v?.id);
        const listLeaveInMonth = addDataDailyLeave(userLeave?.requests, user, numberOfDay);
        const totalLeave = userLeave?.requests.reduce((sum, item) => { return sum + item?.days }, 0);
        const row = {
          account: user?.username,
          project: `${project?.code} (LEAVE)`,
          customer: customer?.name,
          period: currentDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
          }),
          billable: '',
          type: user?.position,
          ot: 0,
          ...listLeaveInMonth,
          total: totalLeave,
        }
        rows.push(row);
      }

      const userOTs = requests.reduce((list, request) => {
        if (request?.userId === user?.id && request?.type === RequestTypes.OT) {
          const requestByProject = list.find(v => v?.projectId === request?.projectId);
          if (requestByProject) {
            requestByProject?.requests.push(request);
          } else {
            list.push({ projectId: request?.projectId, requests: [request] })
          }
        }
        return list
      }, [])

      for (const userOT of userOTs) {
        const project = projects.find(v => v?.id === userOT?.projectId);
        const customer = customers.find(v => project?.customerId === v?.id);
        const listOTInMonth = addDataOT(userOT?.requests, user, numberOfDay);
        const totalOT = userOT?.requests.reduce((sum, item) => { return sum + item?.days }, 0);
        const row = {
          account: user?.username,
          project: `${project?.code} (OT)`,
          customer: customer?.name,
          period: currentDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
          }),
          billable: '',
          type: user?.position,
          ot: 0,
          ...listOTInMonth,
          total: totalOT,
        }
        rows.push(row);
      }
      if (department && isContractHistory) {
        const listAllocationInMonth = addDataAllocationInDailyProject(allocationOfUser, user, numberOfDay);
        const arrEffort = Object.values(listAllocationInMonth).filter(v => typeof v === 'number');
        const reducerTotalEffort = (accumulator: number, item: number) => {
          return accumulator + item;
        };
        const totalEffort = arrEffort.reduce(reducerTotalEffort, 0);
        const row = {
          account: user?.username,
          project: 'Daily',
          dept: department?.code,
          customer: 'LTS',
          period: currentDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
          }),
          billable: 'unbillable',
          type: user?.position,
          ot: 0,
          ...listAllocationInMonth,
          total: totalEffort,
        };
        let hasDailyProject = false;
        for (let i = 1; i <= numberOfDay; i++) {
          if (row[`d${i}`] == EffortDefault.FULL) {
            hasDailyProject = true;
            break;
          }
        }
        if (hasDailyProject) rows.push(row);
      }

    });

    rows.sort((row1, row2) => (row1.account >= row2.account ? 1 : -1));
    sheet.addRows(rows);
  }


  //sheet ThuyCoi
  async _addSheetWorkDay(sheet: Worksheet, startDate: Date, endDate: Date) {
    const timeFilter = {
      endAt: MoreThanOrEqual(startDate),
      startAt: LessThan(endDate),
    }
    const currentDate = startDate;
    const allocations = await this._getAllocationInMonth(startDate, endDate);
    const numberOfDay = differenceInDays(endDate, startDate) + 1;
    const contractHistory = await this.contractHistoryRepository.find({
      where: [
        { ...timeFilter, isActive: true },
        { startAt: LessThanOrEqual(endDate), endAt: null, isActive: true }
      ],
    });
    const listUser = await this.userRepository.find({ relations: ['userProjects', 'department'] });

    /**
     * lọc ra những user đang active trong khoảng startDate -> endDate
     */
    const users = listUser.filter(
      user => (
        contractHistory.some(c => c.userId === user?.id)
        && (
          user?.isActive ||
          (user.banAt
            && new Date(user.banAt).getTime() >= startDate.getTime()
          )
        )
        && user.department?.deletedAt === null
      ))

    const requests = await this.requestRepository.find({
      where: {
        ...timeFilter,
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });
    const holidays = await this.ConfigHolidayRepository.find({ where: timeFilter });

    const projects = await this.projectRepository.find();

    sheet.columns = [
      { header: 'Account', key: 'account' },
      { header: 'OT', key: 'ot' },
      { header: 'Project', key: 'project' },
      { header: 'Department', key: 'department' },
      { header: 'Level', key: 'level' },
      { header: 'Billable', key: 'billable' },
      { header: 'Position', key: 'position' },
      { header: 'Type', key: 'type' },
      { header: 'Công', key: 'work' },
    ];

    sheet.getColumn(3).width = 20;
    sheet.getColumn(4).width = 20;

    /*
     * check current day of user in any allocation
     */
    const _checkAllocationInDay = (allocations: AllocationEntity[], day: Date) => {
      const hasEffortInThisDate = (startAt, endAt) => day.getTime() >= new Date(startAt).getTime() && day.getTime() <= new Date(endAt).getTime();
      return allocations.some(allocation => hasEffortInThisDate(allocation?.startAt, allocation?.endAt));
    };
    const _getAllocateInDay = (allocations: AllocationEntity[], day: Date) => {
      let effortInDay = 0;
      const hasEffortInThisDate = (startAt, endAt) => day.getTime() >= new Date(startAt).getTime() && day.getTime() <= new Date(endAt).getTime();
      for (const allocate of allocations) {
        if (hasEffortInThisDate(allocate?.startAt, allocate?.endAt)) effortInDay = parseFloat((effortInDay + allocate?.effort).toFixed(1));
      }
      return effortInDay;
    }
    const _getLeaveInDay = (leaves: RequestEntity[], day: Date, projectId: string, effort: number) => {
      const morning = new Date(day); morning.setHours(9);
      const afternoon = new Date(day); afternoon.setHours(14);
      let leaveEffort = 0;
      for (const leave of leaves) {
        if (leave?.projectId === projectId
          && ((leave?.startAt.getTime() <= morning.getTime() && leave?.endAt.getTime() >= morning.getTime()) || (leave?.startAt.getTime() <= afternoon.getTime() && leave?.endAt.getTime() >= afternoon.getTime()))) {
          if (leave?.partialDay === RequestPartialTypes.FULL_DAY) {
            // leaveEffort += 1;
            leaveEffort = (effort === 0) ? leaveEffort : leaveEffort + LEAVE_FULL_DAY;
          } else if ([RequestPartialTypes.MORNING.toString(), RequestPartialTypes.AFTERNOON].includes(leave?.partialDay)) {
            // leaveEffort += 0.5;
            leaveEffort = (effort === 0) ? leaveEffort : leaveEffort + LEAVE_HALF_DAY;
          }
        };
      }
      return leaveEffort;
    }
    const _getLeaveInDaily = (leaves: RequestEntity[], day: Date) => {
      const morning = new Date(day); morning.setHours(9);
      const afternoon = new Date(day); afternoon.setHours(14);
      let leaveEffort = 0;
      for (const leave of leaves) {
        if ((leave?.startAt.getTime() <= morning.getTime() && leave?.endAt.getTime() >= morning.getTime()) || (leave?.startAt.getTime() <= afternoon.getTime() && leave?.endAt.getTime() >= afternoon.getTime())) {
          leaveEffort = (leave?.partialDay === RequestPartialTypes.FULL_DAY) ? leaveEffort + LEAVE_FULL_DAY : leaveEffort + LEAVE_HALF_DAY;
        };
      }
      return leaveEffort;
    }
    const _newRow = (account: string, ot: string, project: string, department: string, type: string, work: number, billable: string, position: string, level: string) =>
      ({ account, ot, project, department, type, work, position, level, billable });
    const _newItem = (account: string, ot: string, project: string, department: string, type: string, work: number, projectId: string, billable: string) =>
      ({ account, ot, project, department, type, work, projectId, billable });
    const _getDaysOT = (listOts: RequestEntity[], otType: string, c: ContractHistoryEntity) => {
      let result = { day: 0, statusContract: '' };
      let days = 0;
      let statusContract = c?.status;
      let typeContract = '';
      switch (statusContract) {
        case StatusContract.COLLABORATORS:
          typeContract = 'CON';
          break;
        case StatusContract.PROBATIONARY_STAFF:
          typeContract = 'PRO';
          break;
        case StatusContract.OFFICIAL_STAFF:
          typeContract = 'EMP';
          break;
        default:
          break;
      }
      let endAt: number;
      if (c?.endAt) {
        endAt = c?.endAt?.getTime();
      } else {
        // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
        endAt = endDate.getTime();
      }
      listOts.filter(listOt => {
        const inContract = c?.startAt.getTime() <= listOt?.startAt?.getTime() && listOt?.startAt?.getTime() < endAt;
        return listOt?.reason?.code == otType && inContract
      }).forEach(ot => { days += ot?.days });
      result.day = days;
      result.statusContract = typeContract;
      return result;
    }
    const rows = []
    users.forEach(user => {
      let listWorkDays = [];
      const department = user.department?.code
      const contractHistoryUser = contractHistory.filter(item => item?.username === user?.username);
      const leaveRequests = requests.filter(request =>
        request?.type == RequestTypes.LEAVE &&
        user?.id == request?.userId &&
        request?.reason?.code !== ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE &&
        !holidays?.some((holiday) => request.startAt?.getTime() >= holiday.startAt?.getTime() && request.startAt?.getTime() <= holiday.endAt?.getTime())
      );
      const otRequest = requests.filter(request => request?.type == RequestTypes.OT && user?.id == request?.userId);
      projects.forEach(project => {
        /*calculate working days in each project */
        const allocationInProjects = allocations.filter(allocation => allocation?.userId == user?.id && allocation?.projectId == project?.id);

        const leaveRequestInProjects = leaveRequests.filter(leave => leave?.projectId === project?.id);
        let totalLeave = 0;
        let totalActualWorkDay1 = 0;
        let totalActualWorkDay2 = 0;
        let totalActualWorkDay3 = 0;
        if (leaveRequestInProjects && leaveRequestInProjects.length > 0) leaveRequestInProjects.forEach(leave => { totalLeave += leave?.days })
        allocationInProjects.forEach(allocationInProject => {

          for (let i = 1; i <= numberOfDay; i++) {
            // 30 ngày trong tháng
            const currentDay = new Date(currentDate?.getFullYear(), currentDate?.getMonth(), i, 7, 0, 0);
            // Chủ nhật và thứ bảy
            const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
            // Nằm trong ngày allocation
            const isAllocationInDay = currentDay?.getTime() >= new Date(allocationInProject?.startAt)?.getTime() && currentDay?.getTime() <= new Date(allocationInProject?.endAt)?.getTime();
            // check ngày holiday
            const isHoliday = this._checkHoliday(holidays, currentDay);

            let effort = 0;

            if (isAllocationInDay) {
              effort = allocationInProject?.effort;
            }

            const leaveDays = _getLeaveInDay(leaveRequestInProjects, currentDay, allocationInProject?.projectId, effort) ?? 0;
            if (!isSatOrSunday && !isHoliday && isAllocationInDay) {
              // totalActualWorkDay += allocationInProject.effort;
              contractHistoryUser.forEach(v => {
                let endAt;
                if (v?.endAt) {
                  endAt = v?.endAt?.getTime();
                } else {
                  // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
                  endAt = endDate.getTime();
                }
                const inContract = isBefore(currentDay?.getTime(), endAt) && isBefore(v?.startAt?.getTime(), currentDay?.getTime())
                //kiểm tra có phải ctv không
                if (v?.status === StatusContract.COLLABORATORS && inContract) {
                  totalActualWorkDay1 = parseFloat((totalActualWorkDay1 + allocationInProject?.effort - leaveDays).toFixed(1));
                  //kiểm tra có phải thử việc không
                } else if (v?.status === StatusContract.PROBATIONARY_STAFF && inContract) {
                  totalActualWorkDay2 = parseFloat((totalActualWorkDay2 + allocationInProject?.effort - leaveDays).toFixed(1));
                  //Kiểm tra có phải nv chính thức không.
                } else if (v?.status === StatusContract.OFFICIAL_STAFF && inContract) {
                  totalActualWorkDay3 = parseFloat((totalActualWorkDay3 + allocationInProject?.effort - leaveDays).toFixed(1));
                }
              })
            }
          }
        })
        if (allocationInProjects.length > 0) {
          const projectCode = allocationInProjects[0]?.project?.code;
          const projectId = allocationInProjects[0]?.project?.id;
          const billable = allocationInProjects[0]?.billable ? 'billable' : 'unbillable'
          if (totalActualWorkDay1 > 0) {
            listWorkDays.push(_newItem(user?.username, '', projectCode, department, 'CON', totalActualWorkDay1, projectId, billable));
            // rows.push(_newRow(user?.username, '', allocationInProjects[0]?.project?.code, department, 'CON', totalActualWorkDay1 - totalLeave,));
          }
          if (totalActualWorkDay2 > 0) {
            listWorkDays.push(_newItem(user?.username, '', projectCode, department, 'PRO', totalActualWorkDay2, projectId, billable));
            // rows.push(_newRow(user?.username, '', allocationInProjects[0]?.project?.code, department, 'PRO', totalActualWorkDay2 - totalLeave,));
          }
          if (totalActualWorkDay3 > 0) {
            listWorkDays.push(_newItem(user?.username, '', projectCode, department, 'EMP', totalActualWorkDay3, projectId, billable));
            // rows.push(_newRow(user?.username, '', allocationInProjects[0]?.project?.code, department, 'EMP', totalActualWorkDay3 - totalLeave,));
          }
        }

        contractHistoryUser.forEach(c => {
          // const inContract = 
          /*OT*/
          const otInproject = otRequest?.filter(request => request?.projectId == project?.id);
          //OT1-OT3
          const getDayOT1 = _getDaysOT(otInproject, ReasonOTCodes.OT1, c)
          const daysOT1 = getDayOT1?.day;
          const statusContract1 = getDayOT1?.statusContract;
          if (otInproject.length > 0 && daysOT1 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.OT1, otInproject[0]?.project?.code, department, statusContract1, daysOT1, 'unbillable', user.position, user.level))
          }

          const getDayOT2 = _getDaysOT(otInproject, ReasonOTCodes.OT2, c);
          const daysOT2 = getDayOT2?.day;
          const statusContract2 = getDayOT2?.statusContract;
          if (otInproject.length > 0 && daysOT2 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.OT2, otInproject[0]?.project?.code, department, statusContract2, daysOT2, 'unbillable', user.position, user.level))
          }

          const getDayOT3 = _getDaysOT(otInproject, ReasonOTCodes.OT3, c)
          const daysOT3 = getDayOT3?.day;
          const statusContract3 = getDayOT3?.statusContract;
          if (otInproject.length > 0 && daysOT3 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.OT3, otInproject[0]?.project?.code, department, statusContract3, daysOT3, 'unbillable', user.position, user.level))
          }

          const getDayClientOT1 = _getDaysOT(otInproject, ReasonOTCodes.CLIENT_1_OT, c);
          const daysClientOT1 = getDayClientOT1?.day;
          const statusContract4 = getDayClientOT1?.statusContract;
          if (otInproject.length > 0 && daysClientOT1 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.CLIENT_1_OT, otInproject[0]?.project?.code, department, statusContract4, daysClientOT1, 'billable', user.position, user.level))
          }

          const getDayClientOT2 = _getDaysOT(otInproject, ReasonOTCodes.CLIENT_2_OT, c);
          const daysClientOT2 = getDayClientOT2?.day;
          const statusContract5 = getDayClientOT2?.statusContract;
          if (otInproject.length > 0 && daysClientOT2 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.CLIENT_2_OT, otInproject[0]?.project?.code, department, statusContract5, daysClientOT2, 'billable', user.position, user.level))
          }

          const getDayClientOT3 = _getDaysOT(otInproject, ReasonOTCodes.CLIENT_3_OT, c)
          const daysClientOT3 = getDayClientOT3.day;
          const statusContract6 = getDayClientOT3.statusContract;
          if (otInproject.length > 0 && daysClientOT3 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.CLIENT_3_OT, otInproject[0]?.project?.title, department, statusContract6, daysClientOT3, 'billable', user.position, user.level))
          }
        })
      })

      let effortLeaveNotAllocate = 0;
      for (const leave of leaveRequests) {
        const isInAllocate = listWorkDays.find(v => v?.projectId === leave?.projectId);
        if (!isInAllocate) effortLeaveNotAllocate = parseFloat((effortLeaveNotAllocate + leave?.days).toFixed(1));
      }
      let isMinusEffort = false;
      let dataWorkDay = [];
      for (const item of listWorkDays) {
        if (item?.work > effortLeaveNotAllocate && !isMinusEffort) {
          item.work = parseFloat((item.work - effortLeaveNotAllocate).toFixed(1));
          isMinusEffort = true;
        }
        dataWorkDay.push(_newRow(item?.account, item?.ot, item?.project, item?.department, item?.type, item?.work, item?.billable, user.position, user.level));
      }
      dataWorkDay.forEach(v => {
        rows.push(v);
      })

      /* calculate working days in daily project */
      const allocationOfUser = allocations.filter(allocation => allocation?.userId == user?.id);
      let totalActualWorkDayInDaily1 = 0;
      let totalActualWorkDayInDaily2 = 0;
      let totalActualWorkDayInDaily3 = 0;
      for (let i = 1; i <= numberOfDay; i++) {
        let effortInDay = 0;
        let leaveInDaily = 0;
        const currentDay = new Date(currentDate?.getFullYear(), currentDate?.getMonth(), i, 7, 0, 0);
        const leaveDays = _getLeaveInDaily(leaveRequests, currentDay);
        const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
        const isAllocationInDay = _checkAllocationInDay(allocationOfUser, currentDay);
        effortInDay = _getAllocateInDay(allocationOfUser, currentDay);
        const isHoliday = this._checkHoliday(holidays, currentDay);
        leaveInDaily = (listWorkDays.length > 0) ? 0 : leaveDays;
        if (!isSatOrSunday && (effortInDay < 1) && !isHoliday) {
          contractHistoryUser.forEach(v => {
            // Nếu không có ngày kết thúc của hợp đồng thì sẽ lấy ngày cuối tháng
            let endAt = v?.endAt ? v?.endAt?.getTime() : endDate.getTime();
            const inContract = (currentDay?.getTime() <= (endAt)) && (v?.startAt?.getTime() <= currentDay?.getTime())
            //kiểm tra có phải ctv không
            if (v?.status === StatusContract.COLLABORATORS && inContract) {
              totalActualWorkDayInDaily1 += parseFloat((1 - effortInDay - leaveInDaily).toFixed(1));
              //kiểm tra có phải thử việc không
            } else if (v?.status === StatusContract.PROBATIONARY_STAFF && inContract) {
              totalActualWorkDayInDaily2 += parseFloat((1 - effortInDay - leaveInDaily).toFixed(1));
              //Kiểm tra có phải nv chính thức không.
            } else if (v?.status === StatusContract.OFFICIAL_STAFF && inContract) {
              totalActualWorkDayInDaily3 += parseFloat((1 - effortInDay - leaveInDaily).toFixed(1));
            }
          })
        }
      }

      if (totalActualWorkDayInDaily1 !== 0) {
        rows.push(_newRow(user?.username, '', 'Daily', department, 'CON', totalActualWorkDayInDaily1, 'unbillable', user.position, user.level))
      }
      if (totalActualWorkDayInDaily2 !== 0) {
        rows.push(_newRow(user?.username, '', 'Daily', department, 'PRO', totalActualWorkDayInDaily2, 'unbillable', user.position, user.level))
      }
      if (totalActualWorkDayInDaily3 !== 0) {
        rows.push(_newRow(user?.username, '', 'Daily', department, 'EMP', totalActualWorkDayInDaily3, 'unbillable', user.position, user.level))
      }

      /**
       * calculate leave day paid
      */
      const leavepaids = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code !== ReasonLeaveCodes.WITHOUT_PAY_LEAVE &&
        leaveRequest?.reason?.code !== ReasonLeaveCodes.SICK_LEAVE &&
        leaveRequest?.reason?.code !== ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE &&
        leaveRequest?.reason?.code !== ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE &&
        leaveRequest?.reason?.code !== ReasonLeaveCodes.MATERNITY_LEAVE
      );
      let dayLeavepaids1 = 0;
      let dayLeavepaids2 = 0;
      let dayLeavepaids3 = 0;

      leavepaids.forEach(leavepaid => {
        contractHistoryUser.forEach(v => {
          let endAt: number;
          if (v?.endAt) {
            endAt = v?.endAt?.getTime();
          } else {
            // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
            endAt = endDate.getTime();
          }
          const inContract = leavepaid?.startAt?.getTime() >= v?.startAt?.getTime() && leavepaid?.startAt?.getTime() <= endAt;
          if (v?.status === StatusContract.COLLABORATORS && inContract) {
            return dayLeavepaids1 += leavepaid?.days;
          } else if (v?.status === StatusContract.PROBATIONARY_STAFF && inContract) {
            return dayLeavepaids2 += leavepaid?.days;
          } else if (v?.status === StatusContract.OFFICIAL_STAFF && inContract) {
            return dayLeavepaids3 += leavepaid?.days;
          }
        })

      })
      if (dayLeavepaids1 !== 0) {
        rows.push(_newRow(user?.username, '', 'DailyLeave', department, 'CON', dayLeavepaids1, '', user.position, user.level))
      }
      if (dayLeavepaids2 !== 0) {
        rows.push(_newRow(user?.username, '', 'DailyLeave', department, 'PRO', dayLeavepaids2, '', user.position, user.level))
      }
      if (dayLeavepaids3 !== 0) {
        rows.push(_newRow(user?.username, '', 'DailyLeave', department, 'EMP', dayLeavepaids3, '', user.position, user.level))
      }

      /**
       * calculate leave day unpaid
      */
      const leaveUnpaids = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code === ReasonLeaveCodes.WITHOUT_PAY_LEAVE ||
        leaveRequest?.reason?.code === ReasonLeaveCodes.SICK_LEAVE ||
        leaveRequest?.reason?.code === ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE ||
        leaveRequest?.reason?.code === ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE ||
        leaveRequest?.reason?.code === ReasonLeaveCodes.MATERNITY_LEAVE
      );
      let dayLeaveUnpaids1 = 0;
      let dayLeaveUnpaids2 = 0;
      let dayLeaveUnpaids3 = 0;
      leaveUnpaids.forEach(leaveUnpaid => {
        contractHistoryUser.forEach(v => {
          let endAt: number = v?.endAt ? endOfDay(v?.endAt)?.getTime() : endDate.getTime()
          const inContract = leaveUnpaid?.startAt?.getTime() >= startOfDay(v?.startAt).getTime() && leaveUnpaid?.startAt?.getTime() <= endAt;
          if (v?.status === StatusContract.COLLABORATORS && inContract) {
            return dayLeaveUnpaids1 += leaveUnpaid?.days;
          } else if (v?.status === StatusContract.PROBATIONARY_STAFF && inContract) {
            return dayLeaveUnpaids2 += leaveUnpaid?.days;
          } else if (v?.status === StatusContract.OFFICIAL_STAFF && inContract) {
            return dayLeaveUnpaids3 += leaveUnpaid?.days;
          }
        })
      });
      if (dayLeaveUnpaids1 !== 0) {
        rows.push(_newRow(user?.username, '', 'Dailyleave_unpaid', department, 'CON', dayLeaveUnpaids1, '', user.position, user.level))
      }
      if (dayLeaveUnpaids2 !== 0) {
        rows.push(_newRow(user?.username, '', 'Dailyleave_unpaid', department, 'PRO', dayLeaveUnpaids2, '', user.position, user.level))
      }
      if (dayLeaveUnpaids3 !== 0) {
        rows.push(_newRow(user?.username, '', 'Dailyleave_unpaid', department, 'EMP', dayLeaveUnpaids3, '', user.position, user.level))
      }
    })

    rows.sort((row1, row2) => (row1?.account >= row2?.account ? 1 : -1));
    sheet.addRows(rows);
  }

  async _addSheetWorkDayInMonth(sheet: Worksheet, startDate: Date, endDate: Date, contractType: string) {
    const timeFilter = {
      endAt: MoreThanOrEqual(startDate),
      startAt: LessThan(endDate),
    }
    const contractFilter: any = {};
    if(contractType){
      contractFilter.status = contractType;
    }
    const currentDate = startDate;
    const allocations = await this._getAllocationInMonth(startDate, endDate);
    const numberOfDay = differenceInDays(endDate, startDate) + 1;
    const contractHistory = await this.contractHistoryRepository.find({
      where: [
        { ...timeFilter,...contractFilter, isActive: true },
        { ...contractFilter,startAt: LessThanOrEqual(endDate), endAt: null, isActive: true }
      ],
    });
    const listUser = await this.userRepository.find({ relations: ['userProjects', 'department'] });

    /**
     * lọc ra những user đang active trong khoảng startDate -> endDate
     */
    const users = listUser.filter(
      user => (
        contractHistory.some(c => c.userId === user?.id)
        && (
          user?.isActive ||
          (user.banAt
            && new Date(user.banAt).getTime() >= startDate.getTime()
          )
        )
        && user.department?.deletedAt === null
      ))

    const requests = await this.requestRepository.find({
      where: {
        ...timeFilter,
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });
    const timeKeepingErrors = await this.timeKeepingErrorRepository.find({
      where: {
        time: Between(startDate, endDate),
      }
    });
    const holidays = await this.ConfigHolidayRepository.find({ where: timeFilter });

    const projects = await this.projectRepository.find();
    const DAILY = 'Daily';
    const ERROR_TIMEKEEPING = 'Error_Timekeeping';
    const defaultHour = 7;
    const defaultTypeContract = 'NON';
    const defaultTypeOT = '';
    const INIT_STRING_VALUE = '';
    const listTypeContract = [
      { status: StatusContract.COLLABORATORS, type: 'CON' },
      { status: StatusContract.PROBATIONARY_STAFF, type: 'PRO' },
      { status: StatusContract.OFFICIAL_STAFF, type: 'EMP' },
    ]
    const listLeaveUnpaid = [
      ReasonLeaveCodes.WITHOUT_PAY_LEAVE.toString(),
      ReasonLeaveCodes.SICK_LEAVE.toString(),
      ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE.toString(),
      ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE.toString(),
      ReasonLeaveCodes.MATERNITY_LEAVE.toString()
    ]
    let mapProject = new Map();
    for (const project of projects) {
      mapProject.set(`${project?.id}`, project);
    }

    sheet.columns = SHEET_THUY_COI_COLUMNS;

    sheet.getColumn(3).width = 20;
    sheet.getColumn(4).width = 20;
    sheet.getColumn(10).width = 20;

    const _newRow = (account: string, ot: string, project: string, department: string, type: string, work: number, billable: string, position: string, level: string, note: string) =>
      ({ account, ot, project, department, type, work, position, level, billable, note });
    const _getDaysOT = (listOts: RequestEntity[], otType: string, c: ContractHistoryEntity) => {
      let result = { day: 0, statusContract: '' };
      let days = 0;
      let statusContract = c?.status;
      let typeContract = listTypeContract.find(v => v?.status === statusContract)?.type ?? '';
      let endAt: number;
      if (c?.endAt) {
        endAt = endOfDay(c?.endAt)?.getTime();
      } else {
        // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
        endAt = endDate.getTime();
      }
      listOts.filter(listOt => {
        const inContract = c?.startAt.getTime() <= listOt?.startAt?.getTime() && listOt?.startAt?.getTime() < endAt;
        return listOt?.reason?.code == otType && inContract
      }).forEach(ot => { days += ot?.days });
      result.day = days;
      result.statusContract = typeContract;
      return result;
    }

    const getErrorTimekeepingEffortInDay = (date: Date, timekeepingErrors: TimekeepingErrorEntity[], leaveRequests: RequestEntity[]) => {
      let effort = 0;
      const timekeepingErrorInDay = timekeepingErrors.filter(v => isSameDay(new Date(v?.time), date));
      for (const error of timekeepingErrorInDay) {
        const isInLeaveMorning = leaveRequests.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.MORNING));
        const isInLeaveAfternoon = leaveRequests.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.AFTERNOON));
        const isInLeaveFullDay = leaveRequests.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.FULL_DAY));
        const isLeaderConfirm = error?.leaderConfirm === TimekeepingErrorStatus.CONFIRM;
        const isHasReason = (error?.reason && error?.reason?.length > 0);
        const isLate10AndSoon15hNotInLeave = (error?.type === TimekeepingError.LATE_10AM && !isInLeaveMorning) || (error?.type === TimekeepingError.SOON_15H30 && !isInLeaveAfternoon);
        const isNoFingerprintDataNotInLeave = (error?.type === TimekeepingError.NOT_CHECK_IN && !isInLeaveMorning) || (error?.type === TimekeepingError.NOT_CHECK_OUT && !isInLeaveAfternoon);
        // remove error if inLeaveFullDay
        if (isInLeaveFullDay
          || (isInLeaveMorning && isInLeaveAfternoon)
          || ([TimekeepingError.LATE.toString(), TimekeepingError.SOON.toString()].includes(error?.type) && isLeaderConfirm && error?.reason === TimekeepingErrorReason.LEADER_CONFIRM_FOR_WORK_REASON)
          || ([TimekeepingError.LATE_10AM.toString(), TimekeepingError.SOON_15H30.toString()].includes(error?.type) && isLeaderConfirm && error?.reason === TimekeepingErrorReason.WORK_REASON)
          || (TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST === error?.type && isLeaderConfirm && error?.reason === TimekeepingErrorReason.ONSITE)) {
          continue;
        }
        // check late 10am and soon 15h30 not confirm
        if (!(isLeaderConfirm && isHasReason) && [TimekeepingError.LATE_10AM.toString(), TimekeepingError.SOON_15H30.toString()].includes(error?.type) && isLate10AndSoon15hNotInLeave) {
          effort += LEAVE_HALF_DAY;
          continue
        }
        if (isLeaderConfirm && [TimekeepingErrorReason.OFF_HALF_DAY.toString(), TimekeepingErrorReason.LATE_10AM_OR_SOON_15H30.toString()].includes(error?.reason) && isLate10AndSoon15hNotInLeave) {
          effort += LEAVE_HALF_DAY;
          continue;
        }
        // check Forgot fingerprint dot not confirm
        if (!isLeaderConfirm && error?.reason !== TimekeepingErrorReason.OFF_FULL_DAY && isNoFingerprintDataNotInLeave) {
          effort += LEAVE_HALF_DAY;
          continue;
        }
        if ([TimekeepingError.NOT_CHECK_IN.toString(), TimekeepingError.NOT_CHECK_OUT.toString()].includes(error?.type) && error?.reason === TimekeepingErrorReason.OFF_FULL_DAY) {
          effort += ((isInLeaveAfternoon || isInLeaveMorning) ? LEAVE_HALF_DAY : LEAVE_FULL_DAY);
          continue;
        }
        if (isLeaderConfirm && error?.reason === TimekeepingErrorReason.OFF_HALF_DAY && isNoFingerprintDataNotInLeave) {
          effort += LEAVE_HALF_DAY;
          continue;
        }
        if (isLeaderConfirm && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.OFF_FULL_DAY) {
          effort += ((isInLeaveAfternoon || isInLeaveMorning) ? LEAVE_HALF_DAY : LEAVE_FULL_DAY);
          continue;
        }
        // check NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST not confirm
        if (error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.OFF_HALF_DAY) {
          if (!(isInLeaveMorning || isInLeaveAfternoon)) effort += LEAVE_HALF_DAY;
          continue;
        }
        if (!(isLeaderConfirm) && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST) {
          effort += ((isInLeaveAfternoon || isInLeaveMorning) ? LEAVE_HALF_DAY : LEAVE_FULL_DAY);
        }
      }
      return effort;
    }

    const getTypeContact = (date: Date, contracts: ContractHistoryEntity[]) => {
      let typeContract = defaultTypeContract;
      contracts.forEach(v => {
        let endAt;
        if (v?.endAt) {
          endAt = endOfDay(v?.endAt)?.getTime();
        } else {
          // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
          endAt = endOfMonth(date);
        }
        const status = v?.status;
        const inContract = isBefore(date?.getTime(), endAt) && (isBefore(v?.startAt?.getTime(), date?.getTime()) || isEqual(v?.startAt?.getTime(), date?.getTime()) )        //kiểm tra có phải ctv không
        if (inContract) {
          typeContract = listTypeContract.find(v => v?.status === status)?.type;
        }
      })
      return typeContract;
    }
    const fetchTimeSheetUserInRangeTime = (startAt: Date, endAt: Date, contracts: ContractHistoryEntity[]) => {
      const date = new Date(startAt?.getTime());
      const dates: { date: Date, allocation: AllocationInDay[], dailyLeavePaid: number, dailyLeaveUnPaid: number, typeContract: string, totalEffort: number, errorTimekeepingEffort: number }[] = [];
      while (date <= endAt) {
        const day = new Date(date);
        const typeContract = getTypeContact(day, contracts);
        dates.push({
          date: new Date(date),
          allocation: [],
          dailyLeavePaid: EffortDefault.NON,
          dailyLeaveUnPaid: EffortDefault.NON,
          errorTimekeepingEffort: EffortDefault.NON,
          typeContract,
          totalEffort: EffortDefault.NON
        });
        date.setDate(date.getDate() + 1);
      }
      return dates.filter(v => v && !isWeekend(new Date(v?.date)));
    }
    const rows = []
    users.forEach(user => {
      let listDataWorkInMonth: { project: string, type: string, work: number, billable: string, note: string }[] = [];
      const department = user.department?.code
      const contractHistoryUser = contractHistory.filter(item => item?.userId === user?.id);
      const dataAllocationInMonth = fetchTimeSheetUserInRangeTime(startDate, endDate, contractHistoryUser);
      const allLeaveRequests = requests.filter(request =>
        request?.type == RequestTypes.LEAVE &&
        user?.id == request?.userId &&
        !holidays?.some((holiday) => request.startAt?.getTime() >= holiday.startAt?.getTime() && request.startAt?.getTime() <= holiday.endAt?.getTime())
      );
      const leaveRequests = requests.filter(request =>
        request?.type == RequestTypes.LEAVE &&
        user?.id == request?.userId &&
        request?.reason?.code !== ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE &&
        !holidays?.some((holiday) => request.startAt?.getTime() >= holiday.startAt?.getTime() && request.startAt?.getTime() <= holiday.endAt?.getTime())
      );
      const otRequest = requests.filter(request => request?.type == RequestTypes.OT && user?.id == request?.userId);
      const allocationUsers = allocations.filter(allocation => allocation?.userId == user?.id);
      const userTimekeepingErrors = timeKeepingErrors.filter(timeKeeping => timeKeeping.userId === user?.id);
      dataAllocationInMonth.forEach(dataAllocationInDay => {
        let errorEffort = EffortDefault.NON, errorTimekeepingEffort = EffortDefault.NON, leaveNotHaveAllocate = EffortDefault.NON;
        const currentDay = new Date(dataAllocationInDay?.date); currentDate.setHours(defaultHour);
        const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
        const isHoliday = this._checkHoliday(holidays, currentDay);
        const typeContract = getTypeContact(currentDay, contractHistoryUser);
        if (typeContract !== defaultTypeContract && !isHoliday) {
          const allocateInDay = allocationUsers.filter(v => currentDay?.getTime() >= new Date(v?.startAt)?.getTime() && currentDay?.getTime() <= new Date(v?.endAt)?.getTime())
          for (const allocate of allocateInDay) {
            const isHaveEffort = allocate?.effort > EffortDefault.NON;
            let allocationInDay = dataAllocationInDay.allocation.find(v => v?.projectId === allocate?.projectId);
            if (allocationInDay) {
              allocationInDay.effort += allocate.effort;
            } else if (isHaveEffort) {
              dataAllocationInDay.allocation.push({
                projectId: allocate?.projectId,
                projectCode: mapProject.get(allocate?.projectId)?.code,
                effort: allocate?.effort,
                billable: allocate?.billable,
              })
            }
          }
          for (const leaveRequest of leaveRequests) {
            if ((isSameDay(leaveRequest?.startAt, currentDay) || isSameDay(leaveRequest?.endAt, currentDay) || (isBefore(leaveRequest?.startAt, currentDay) && isBefore(currentDay, leaveRequest?.endAt)))) {
              const dayLeave = leaveRequest?.partialDay === RequestPartialTypes.FULL_DAY ? LEAVE_FULL_DAY : LEAVE_HALF_DAY;
              const typeDailyLeave = listLeaveUnpaid.includes(leaveRequest?.reason?.code) ? TypeDailyLeave.DailyLeaveUnpaid : TypeDailyLeave.DailyLeavePaid;
              let allocateHaveLeave = dataAllocationInDay.allocation.find(v => v?.projectId === leaveRequest?.projectId);
              if (allocateHaveLeave && allocateHaveLeave.effort >= dayLeave) {
                allocateHaveLeave.effort -= dayLeave;
              } else {
                leaveNotHaveAllocate += dayLeave;
              }
              if (typeDailyLeave === TypeDailyLeave.DailyLeavePaid) {
                dataAllocationInDay.dailyLeavePaid += dayLeave
              } else {
                dataAllocationInDay.dailyLeaveUnPaid += dayLeave
              }
            }
          }

          const effortInDay = dataAllocationInDay.allocation.reduce((sum, item) => { return sum + item.effort }, EffortDefault.NON);
          const leaveInDay = dataAllocationInDay.dailyLeavePaid + dataAllocationInDay.dailyLeaveUnPaid;
          errorTimekeepingEffort = getErrorTimekeepingEffortInDay(currentDay, userTimekeepingErrors, allLeaveRequests);
          errorEffort = errorTimekeepingEffort + leaveNotHaveAllocate;
          dataAllocationInDay.totalEffort = parseFloat((EffortDefault.FULL - errorTimekeepingEffort - dataAllocationInDay.dailyLeaveUnPaid).toFixed(1));
          dataAllocationInDay.errorTimekeepingEffort = errorTimekeepingEffort;
          //Add Daily if have
          if ((effortInDay + leaveInDay) < EffortDefault.FULL) {
            dataAllocationInDay.allocation.push({
              projectId: DAILY,
              projectCode: DAILY,
              effort: EffortDefault.FULL - (effortInDay + leaveInDay)
            })
          }

          dataAllocationInDay.allocation.forEach(v => {
            if (errorEffort > EffortDefault.NON) {
              let effortInAllocate = v.effort;
              v.effort = (v.effort < errorEffort) ? EffortDefault.NON : parseFloat((v.effort - errorEffort).toFixed(1));
              errorEffort = parseFloat((errorEffort - effortInAllocate).toFixed(1));
            }
          })
        }
      })

      for (const dataAllocationInDay of dataAllocationInMonth) {
        if (dataAllocationInDay?.allocation?.length > 0) {
          dataAllocationInDay?.allocation.forEach(item => {
            let allocateProject = listDataWorkInMonth.find(v => v?.project === item?.projectCode && v?.type === dataAllocationInDay?.typeContract);
            if (allocateProject) {
              allocateProject.work = parseFloat((allocateProject.work + item.effort).toFixed(1));
            } else {
              listDataWorkInMonth.push({
                project: item?.projectCode,
                type: dataAllocationInDay.typeContract,
                billable: item?.billable ? TypeBillable.Billable : TypeBillable.UnBillable,
                work: item.effort,
                note: '',
              })
            }
          })
        }
        if (dataAllocationInDay.dailyLeavePaid > 0) {
          let projectLeavePaid = listDataWorkInMonth.find(v => v?.project === TypeDailyLeave.DailyLeavePaid && v?.type === dataAllocationInDay?.typeContract);
          if (projectLeavePaid) {
            projectLeavePaid.work += dataAllocationInDay.dailyLeavePaid;
          } else {
            listDataWorkInMonth.push({
              project: TypeDailyLeave.DailyLeavePaid,
              type: dataAllocationInDay.typeContract,
              billable: '',
              work: dataAllocationInDay.dailyLeavePaid,
              note: '',
            })
          }
        }
        if (dataAllocationInDay.dailyLeaveUnPaid > 0) {
          let projectLeaveUnPaid = listDataWorkInMonth.find(v => v?.project === TypeDailyLeave.DailyLeaveUnpaid && v?.type === dataAllocationInDay?.typeContract && v?.note !== ERROR_TIMEKEEPING);
          if (projectLeaveUnPaid) {
            projectLeaveUnPaid.work += dataAllocationInDay.dailyLeaveUnPaid;
          } else {
            listDataWorkInMonth.push({
              project: TypeDailyLeave.DailyLeaveUnpaid,
              type: dataAllocationInDay.typeContract,
              billable: '',
              work: dataAllocationInDay.dailyLeaveUnPaid,
              note: '',
            })
          }
        }
        if (dataAllocationInDay.errorTimekeepingEffort > 0) {
          let projectErrorTimekeeping = listDataWorkInMonth.find(v => v?.project === TypeDailyLeave.DailyLeaveUnpaid && v?.type === dataAllocationInDay?.typeContract && v?.note === ERROR_TIMEKEEPING);
          if (projectErrorTimekeeping) {
            projectErrorTimekeeping.work += dataAllocationInDay.errorTimekeepingEffort;
          } else {
            listDataWorkInMonth.push({
              project: TypeDailyLeave.DailyLeaveUnpaid,
              type: dataAllocationInDay.typeContract,
              billable: '',
              work: dataAllocationInDay.errorTimekeepingEffort,
              note: ERROR_TIMEKEEPING,
            })
          }
        }
      }
      listDataWorkInMonth.forEach(v => {
        if (parseFloat(v?.work?.toFixed(1)) > 0)
          rows.push(_newRow(user?.username, '', v?.project, department, v?.type, parseFloat(v?.work?.toFixed(1)), v?.billable, user.position, user.standard, v?.note))
      })

      projects.forEach(project => {
        contractHistoryUser.forEach(c => {
          /*OT*/
          const otInproject = otRequest?.filter(request => request?.projectId == project?.id);
          //OT1-OT3
          const getDayOT1 = _getDaysOT(otInproject, ReasonOTCodes.OT1, c)
          const daysOT1 = getDayOT1?.day;
          const statusContract1 = getDayOT1?.statusContract;
          if (otInproject.length > 0 && daysOT1 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.OT1, otInproject[0]?.project?.code, department, statusContract1, daysOT1, TypeBillable.UnBillable, user.position, user.standard, INIT_STRING_VALUE))
          }

          const getDayOT2 = _getDaysOT(otInproject, ReasonOTCodes.OT2, c);
          const daysOT2 = getDayOT2?.day;
          const statusContract2 = getDayOT2?.statusContract;
          if (otInproject.length > 0 && daysOT2 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.OT2, otInproject[0]?.project?.code, department, statusContract2, daysOT2, TypeBillable.UnBillable, user.position, user.standard, INIT_STRING_VALUE))
          }

          const getDayOT3 = _getDaysOT(otInproject, ReasonOTCodes.OT3, c)
          const daysOT3 = getDayOT3?.day;
          const statusContract3 = getDayOT3?.statusContract;
          if (otInproject.length > 0 && daysOT3 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.OT3, otInproject[0]?.project?.code, department, statusContract3, daysOT3, TypeBillable.UnBillable, user.position, user.standard, INIT_STRING_VALUE))
          }

          const getDayClientOT1 = _getDaysOT(otInproject, ReasonOTCodes.CLIENT_1_OT, c);
          const daysClientOT1 = getDayClientOT1?.day;
          const statusContract4 = getDayClientOT1?.statusContract;
          if (otInproject.length > 0 && daysClientOT1 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.CLIENT_1_OT, otInproject[0]?.project?.code, department, statusContract4, daysClientOT1, TypeBillable.Billable, user.position, user.standard, INIT_STRING_VALUE))
          }

          const getDayClientOT2 = _getDaysOT(otInproject, ReasonOTCodes.CLIENT_2_OT, c);
          const daysClientOT2 = getDayClientOT2?.day;
          const statusContract5 = getDayClientOT2?.statusContract;
          if (otInproject.length > 0 && daysClientOT2 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.CLIENT_2_OT, otInproject[0]?.project?.code, department, statusContract5, daysClientOT2, TypeBillable.Billable, user.position, user.standard, INIT_STRING_VALUE))
          }

          const getDayClientOT3 = _getDaysOT(otInproject, ReasonOTCodes.CLIENT_3_OT, c)
          const daysClientOT3 = getDayClientOT3.day;
          const statusContract6 = getDayClientOT3.statusContract;
          if (otInproject.length > 0 && daysClientOT3 != 0) {
            rows.push(_newRow(user?.username, ReasonOTCodes.CLIENT_3_OT, otInproject[0]?.project?.title, department, statusContract6, daysClientOT3, TypeBillable.Billable, user.position, user.standard, INIT_STRING_VALUE))
          }
        })
      })
    })

    rows.sort((row1, row2) => (row1?.account >= row2?.account ? 1 : -1));
    sheet.addRows(rows);
  }

  // sheet MM
  async _addMonthMM(startDate: Date, endDate: Date) {
    const currentDate = startDate;
    const allocations = await this._getAllocationInMonth(startDate, endDate);
    const contractHistory = await this.contractHistoryRepository.find({ where: { isActive: true } });
    const numberOfDay = differenceInDays(endDate, startDate) + 1;
    const listUser = await this.userRepository.find({ relations: ['userProjects'] });
    const users = listUser.filter(user => (user?.isActive === true || (user?.isActive === false && allocations.some(v => v?.userId === user?.id))))
    const projects = await this.projectRepository.find();

    const requests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThan(endDate),
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });

    const holidays = await this.ConfigHolidayRepository.find();

    /*
     * check current day of user in any allocation
     */
    const _checkAllocationInDay = (allocations: AllocationEntity[], day: Date) => {
      let check = false;
      allocations.forEach(allocation => {
        const hasEffortInThisDate = day?.getTime() >= new Date(allocation?.startAt)?.getTime() && day?.getTime() <= new Date(allocation?.endAt)?.getTime();
        if (hasEffortInThisDate) check = true;
      });
      return check;
    };

    const _newRow = (account: string, otOrLeave: string, project: string, type: string, work: number) => ({ account, otOrLeave, project, type, work });
    const _getDaysOT = (listOts: RequestEntity[], otType: string, c: ContractHistoryEntity) => {
      let result = { day: 0, statusContract: '' };
      let days = 0;
      let statusContract = c?.status;
      let typeContract = '';
      switch (statusContract) {
        case StatusContract.COLLABORATORS:
          typeContract = 'CON';
          break;
        case StatusContract.PROBATIONARY_STAFF:
          typeContract = 'PRO';
          break;
        case StatusContract.OFFICIAL_STAFF:
          typeContract = 'EMP';
          break;
        default:
          break;
      }
      let endAt: number;
      if (c?.endAt) {
        endAt = c?.endAt?.getTime();
      } else {
        // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
        endAt = endDate.getTime();
      }
      listOts.filter(listOt => {
        const inContract = c?.startAt.getTime() <= listOt?.startAt?.getTime() && listOt?.startAt?.getTime() < endAt;
        return listOt?.reason?.code == otType && inContract
      }).forEach(ot => { days += ot?.days });
      result.day = days;
      result.statusContract = typeContract;
      return result;
    }

    const _getLeaveInDay = (leaves: RequestEntity[], day: Date, projectId: string, effort: number) => {
      const morning = new Date(day); morning.setHours(9);
      const afternoon = new Date(day); afternoon.setHours(14);
      let leaveEffort = 0;
      for (const leave of leaves) {
        if (leave?.projectId === projectId
          && ((leave?.startAt.getTime() <= morning.getTime() && leave?.endAt.getTime() >= morning.getTime()) || (leave?.startAt.getTime() <= afternoon.getTime() && leave?.endAt.getTime() >= afternoon.getTime()))) {
          if (leave?.partialDay === RequestPartialTypes.FULL_DAY) {
            leaveEffort = (effort === 0) ? leaveEffort : leaveEffort + 1;
          } else if ([RequestPartialTypes.MORNING.toString(), RequestPartialTypes.AFTERNOON].includes(leave?.partialDay)) {
            leaveEffort = (effort === 0) ? leaveEffort : leaveEffort + 0.5;
          }
        };
      }
      return leaveEffort;
    }

    const rows = []
    users.forEach(user => {
      const contractHistoryUser = contractHistory.filter(item => item?.username === user?.username);
      const leaveRequests = requests.filter(request => request?.type == RequestTypes?.LEAVE && user?.id == request?.userId && request?.reason?.code !== ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE);
      const otRequest = requests.filter(request => request?.type == RequestTypes.OT && user?.id == request?.userId);
      user?.userProjects.forEach(userProject => {
        // Calculate working days in each project
        const leaveInProject = leaveRequests.filter(request => request?.projectId === userProject?.projectId);
        const allocationInProjects = allocations.filter(allocation => allocation?.userId == userProject?.userId && allocation?.projectId == userProject?.projectId);
        let totalActualWorkDay1 = 0;
        let totalActualWorkDay2 = 0;
        let totalActualWorkDay3 = 0;
        allocationInProjects.forEach(allocationInProject => {
          // Loop 30 days
          for (let i = 1; i <= numberOfDay; i++) {
            // 30 ngày trong tháng
            const currentDay = new Date(currentDate?.getFullYear(), currentDate?.getMonth(), i, 7, 0, 0);
            // là thứ bảy chủ nhật.
            const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
            // nằm trong alocation
            const isAllocationInDay = currentDay?.getTime() >= new Date(allocationInProject?.startAt)?.getTime() && currentDay?.getTime() <= new Date(allocationInProject?.endAt)?.getTime();
            // Là ngày nghỉ
            const isHoliday = this._checkHoliday(holidays, currentDay);
            let effort = 0;

            if (isAllocationInDay) {
              effort = allocationInProject?.effort;
            }

            const leaveInDay = (leaveInProject) ? _getLeaveInDay(leaveInProject, currentDay, allocationInProject?.projectId, effort) : 0;

            if (!isSatOrSunday && !isHoliday && isAllocationInDay) {
              contractHistoryUser.forEach(v => {
                let endAt;
                if (v?.endAt) {
                  endAt = v?.endAt?.getTime();
                } else {
                  // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
                  endAt = endDate.getTime();
                }
                const inContract = isBefore(currentDay?.getTime(), endAt) && isBefore(v?.startAt?.getTime(), currentDay?.getTime())
                if (v.status === StatusContract.COLLABORATORS && inContract) { // Kiểm tra có phải ctv không
                  totalActualWorkDay1 += (allocationInProject?.effort - leaveInDay);
                } else if (v.status === StatusContract.PROBATIONARY_STAFF && inContract) { // Kiểm tra có phải thử việc không
                  totalActualWorkDay2 += (allocationInProject?.effort - leaveInDay);
                } else if (v.status === StatusContract.OFFICIAL_STAFF && inContract) { // Kiểm tra có phải nv chính thức không.
                  totalActualWorkDay3 += (allocationInProject?.effort - leaveInDay);
                }
              })
            }
          }
        })

        if (allocationInProjects.length > 0) {
          if (totalActualWorkDay1 > 0) {
            rows.push(_newRow(user?.username, '', allocationInProjects[0]?.project?.code, 'CON', totalActualWorkDay1,));
          }
          if (totalActualWorkDay2 > 0) {
            rows.push(_newRow(user?.username, '', allocationInProjects[0]?.project?.code, 'TV', totalActualWorkDay2,));
          }
          if (totalActualWorkDay3 > 0) {
            rows.push(_newRow(user?.username, '', allocationInProjects[0]?.project?.code, 'EMP', totalActualWorkDay3));
          }
        }

        contractHistoryUser.forEach(c => {
          // OT
          const otInproject = otRequest.filter(request => request?.projectId == userProject?.projectId);
          // OT1-OT3
          const getDayOT1 = _getDaysOT(otInproject, ReasonOTCodes.OT1, c)
          const daysOT1 = getDayOT1?.day;
          const statusContract1 = getDayOT1?.statusContract;
          if (otInproject.length > 0 && daysOT1 != 0) {
            rows.push(_newRow(user?.username, 'OT', otInproject[0]?.project?.code, statusContract1, daysOT1))
          }
          const getDayOT2 = _getDaysOT(otInproject, ReasonOTCodes.OT2, c);
          const daysOT2 = getDayOT2?.day;
          const statusContract2 = getDayOT2?.statusContract;
          if (otInproject.length > 0 && daysOT2 != 0) {
            rows.push(_newRow(user?.username, 'OT', otInproject[0]?.project?.code, statusContract2, daysOT2))
          }
          const getDayOT3 = _getDaysOT(otInproject, ReasonOTCodes.OT3, c)
          const daysOT3 = getDayOT3?.day;
          const statusContract3 = getDayOT3?.statusContract;
          if (otInproject.length > 0 && daysOT3 != 0) {
            rows.push(_newRow(user?.username, 'OT', otInproject[0]?.project?.code, statusContract3, daysOT3))
          }
          const getDayClientOT1 = _getDaysOT(otInproject, ReasonOTCodes.CLIENT_1_OT, c);
          const daysClientOT1 = getDayClientOT1?.day;
          const statusContract4 = getDayClientOT1?.statusContract;
          if (otInproject.length > 0 && daysClientOT1 != 0) {
            rows.push(_newRow(user?.username, 'OT', otInproject[0]?.project?.code, statusContract4, daysClientOT1))
          }
          const getDayClientOT2 = _getDaysOT(otInproject, ReasonOTCodes.CLIENT_2_OT, c);
          const daysClientOT2 = getDayClientOT2?.day;
          const statusContract5 = getDayClientOT2?.statusContract;
          if (otInproject.length > 0 && daysClientOT2 != 0) {
            rows.push(_newRow(user?.username, 'OT', otInproject[0]?.project?.code, statusContract5, daysClientOT2))
          }
          const getDayClientOT3 = _getDaysOT(otInproject, ReasonOTCodes.CLIENT_3_OT, c)
          const daysClientOT3 = getDayClientOT3?.day;
          const statusContract6 = getDayClientOT3?.statusContract;
          if (otInproject.length > 0 && daysClientOT3 != 0) {
            rows.push(_newRow(user?.username, 'OT', otInproject[0]?.project?.code, statusContract6, daysClientOT3))
          }
        })
      })

      /* calculate working days in daily project */
      const allocationOfUser = allocations.filter(allocation => allocation.userId == user.id);
      let totalActualWorkDayInDaily1 = 0;
      let totalActualWorkDayInDaily2 = 0;
      let totalActualWorkDayInDaily3 = 0;
      for (let i = 1; i <= numberOfDay; i++) {
        const currentDay = new Date(currentDate?.getFullYear(), currentDate?.getMonth(), i, 7, 0, 0);
        const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
        const isAllocationInDay = _checkAllocationInDay(allocationOfUser, currentDay);
        const isHoliday = this._checkHoliday(holidays, currentDay);
        if (!isSatOrSunday && !isAllocationInDay && !isHoliday) {
          contractHistoryUser.forEach(v => {
            let endAt: number = v?.endAt ? v?.endAt.getTime() : endDate.getTime()
            const inContract = (currentDay?.getTime() <= (endAt + 86400000)) && (v?.startAt?.getTime() <= currentDay?.getTime())
            if (v?.status === 'COLLABORATORS' && inContract) { // Kiểm tra có phải ctv không
              totalActualWorkDayInDaily1 += 1;
            } else if (v?.status === 'PROBATIONARY_STAFF' && inContract) { // Kiểm tra có phải thử việc không
              totalActualWorkDayInDaily2 += 1;
            } else if (v?.status === 'OFFICIAL_STAFF' && inContract) { // Kiểm tra có phải nv chính thức không.
              totalActualWorkDayInDaily3 += 1;
            }
          })
        }
      }

      if (totalActualWorkDayInDaily1 != 0) {
        rows.push(_newRow(user?.username, '', 'Daily', 'CON', totalActualWorkDayInDaily1))
      }
      if (totalActualWorkDayInDaily2 != 0) {
        rows.push(_newRow(user?.username, '', 'Daily', 'PROBATIONARY_STAFF', totalActualWorkDayInDaily2))
      }
      if (totalActualWorkDayInDaily3 != 0) {
        rows.push(_newRow(user?.username, '', 'Daily', 'EMP', totalActualWorkDayInDaily3))
      }

      /**
       * calculate leave day paid
      */

      const paidLeaves = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code != ReasonTypeLeaveCodes.WITHOUT_PAY_LEAVE);
      let dayPaidLeaves1 = 0;
      let dayPaidLeaves2 = 0;
      let dayPaidLeaves3 = 0;

      paidLeaves.forEach(pl => {
        contractHistoryUser.forEach(v => {
          // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
          let endAt: number = v?.endAt ? v?.endAt?.getTime() : endDate.getTime()
          const inContract = pl?.startAt?.getTime() >= v?.startAt?.getTime() && pl?.startAt?.getTime() <= endAt;
          if (v?.status === 'COLLABORATORS' && inContract) {
            return dayPaidLeaves1 += pl?.days;
          } else if (v?.status === 'PROBATIONARY_STAFF' && inContract) {
            return dayPaidLeaves2 += pl?.days;
          } else if (v?.status === 'OFFICIAL_STAFF' && inContract) {
            return dayPaidLeaves3 += pl?.days;
          }
        })
      })
      if (dayPaidLeaves1 !== 0) {
        rows.push(_newRow(user?.username, 'DailyLeave', 'DailyLeave', 'CON', dayPaidLeaves1))
      }
      if (dayPaidLeaves2 !== 0) {
        rows.push(_newRow(user?.username, 'DailyLeave', 'DailyLeave', 'PROBATIONARY_STAFF', dayPaidLeaves2))
      }
      if (dayPaidLeaves3 !== 0) {
        rows.push(_newRow(user?.username, 'DailyLeave', 'DailyLeave', 'EMP', dayPaidLeaves3))
      }

      /**
       * calculate leave day unpaid
      */
      const unpaidLeaves = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code == ReasonTypeLeaveCodes.WITHOUT_PAY_LEAVE);
      let dayUnpaidLeaves1 = 0;
      let dayUnpaidLeaves2 = 0;
      let dayUnpaidLeaves3 = 0;
      unpaidLeaves.forEach(unpaidLeave => {
        contractHistoryUser.forEach(v => {
          // Nếu không có ngày kết thúc của hợp đồng thì sẽ lấy ngày cuối tháng
          let endAt: number = v?.endAt ? v?.endAt.getTime() : endDate.getTime()
          const inContract = unpaidLeave?.startAt?.getTime() >= v?.startAt?.getTime() && unpaidLeave?.startAt?.getTime() <= endAt;
          if (v?.status === 'COLLABORATORS' && inContract) {
            return dayUnpaidLeaves1 += unpaidLeave?.days;
          } else if (v?.status === 'PROBATIONARY_STAFF' && inContract) {
            return dayUnpaidLeaves2 += unpaidLeave?.days;
          } else if (v?.status === 'OFFICIAL_STAFF' && inContract) {
            return dayUnpaidLeaves3 += unpaidLeave?.days;
          }
        })
      });
      if (dayUnpaidLeaves1 !== 0) {
        rows.push(_newRow(user?.username, 'Dailyleave_unpaid', 'Dailyleave_unpaid', 'CON', dayUnpaidLeaves1))
      }
      if (dayUnpaidLeaves2 !== 0) {
        rows.push(_newRow(user?.username, 'Dailyleave_unpaid', 'Dailyleave_unpaid', 'PROBATIONARY_STAFF', dayUnpaidLeaves2))
      }
      if (dayUnpaidLeaves3 !== 0) {
        rows.push(_newRow(user?.username, 'Dailyleave_unpaid', 'Dailyleave_unpaid', 'EMP', dayUnpaidLeaves3))
      }
    })
    rows.sort((row1, row2) => (row1.account >= row2?.account ? 1 : -1));
    // Convert to sheet MM
    const oneData = (projectCode: string, totalMM: number, emp: number, con: number) => ({ projectCode, totalMM, emp, con });
    const dataMMMonth = []
    const workDays = differenceInBusinessDays(addDays(endDate, 1), startDate);
    projects.forEach(itemProject => {
      let totalMM: number = 0, emp: number = 0, con: number = 0;
      rows.forEach(row => {
        const haveProject = itemProject?.code === row?.project;
        const isOT = row['otOrLeave'] === 'OT';
        const isLeave = row['otOrLeave'] === 'Dailyleave_unpaid' || row['otOrLeave'] === 'DailyLeave';
        const isDailyProject = itemProject?.code === 'DAILY_LEAVE';
        const isCon = row['type'] === 'CON';
        if (haveProject && !isLeave && !isDailyProject) {
          isCon ? con = con + row?.work : emp = emp + row?.work;
        }
      });
      emp = Math.round((emp / workDays) * 100) / 100;
      con = Math.round((con / workDays) * 100) / 100;
      totalMM = emp + con;
      dataMMMonth.push(oneData(itemProject?.code, totalMM, emp, con));
    })
    return dataMMMonth;
  }

  // Add sheet MM
  async _addSheetMM(sheet: Worksheet, year: Date) {
    const projects = await this.projectRepository.find();
    const dataInYear = [];
    sheet.columns = SHEET_MM_COLUMNS;

    sheet.mergeCells('E1:G1]');
    sheet.mergeCells('H1:J1]');
    sheet.mergeCells('K1:M1]');
    sheet.mergeCells('N1:P1]');
    sheet.mergeCells('Q1:S1]');
    sheet.mergeCells('T1:V1]');
    sheet.mergeCells('W1:Y1]');
    sheet.mergeCells('Z1:AB1]');
    sheet.mergeCells('AC1:AE1]');
    sheet.mergeCells('AF1:AH1]');
    sheet.mergeCells('AI1:AK1]');
    sheet.mergeCells('AL1:AN1]');
    sheet.mergeCells('AO1:AQ1]');
    sheet.getColumn(1).width = 20;

    for (let i = 0; i <= 11; i++) {
      const startDate = startOfMonth(year?.setMonth(i));
      const endDate = endOfMonth(year?.setMonth(i));
      const dataMMMonth = await this._addMonthMM(startDate, endDate);
      dataInYear.push(dataMMMonth);
    };

    const rowHead = { projectCode: 'Project code', company: 'LTS', leader: 'Leader', status: 'Status', totalMM: 'Total MM', emp: 'EMP', con: 'CON', totalMM1: 'Total MM', emp1: 'EMP', con1: 'CON', totalMM2: 'Total MM', emp2: 'EMP', con2: 'CON', totalMM3: 'Total MM', emp3: 'EMP', con3: 'CON', totalMM4: 'Total MM', emp4: 'EMP', con4: 'CON', totalMM5: 'Total MM', emp5: 'EMP', con5: 'CON', totalMM6: 'Total MM', emp6: 'EMP', con6: 'CON', totalMM7: 'Total MM', emp7: 'EMP', con7: 'CON', totalMM8: 'Total MM', emp8: 'EMP', con8: 'CON', totalMM9: 'Total MM', emp9: 'EMP', con9: 'CON', totalMM10: 'Total MM', emp10: 'EMP', con10: 'CON', totalMM11: 'Total MM', emp11: 'EMP', con11: 'CON', totalMM12: 'Total MM', emp12: 'EMP', con12: 'CON' };
    const result = [];
    result.push(rowHead);
    projects.forEach(project => {
      const listMM12 = { projectCode: '', company: '', leader: '', status: '', totalMM: 0, emp: 0, con: 0, totalMM1: 0, emp1: 0, con1: 0, totalMM2: 0, emp2: 0, con2: 0, totalMM3: 0, emp3: 0, con3: 0, totalMM4: 0, emp4: 0, con4: 0, totalMM5: 0, emp5: 0, con5: 0, totalMM6: 0, emp6: 0, con6: 0, totalMM7: 0, emp7: 0, con7: 0, totalMM8: 0, emp8: 0, con8: 0, totalMM9: 0, emp9: 0, con9: 0, totalMM10: 0, emp10: 0, con10: 0, totalMM11: 0, emp11: 0, con11: 0, totalMM12: 0, emp12: 0, con12: 0 };
      listMM12.projectCode = project?.code;
      let totalMMofMonth = 0, totalMMEMP = 0, totalCON = 0;
      for (let i = 0; i < dataInYear.length; i++) {
        const emp = 'emp' + (i + 1);
        const totalMM = 'totalMM' + (i + 1);
        const con = 'con' + (i + 1);
        for (let projectX of dataInYear[i]) {
          if (project?.code === projectX?.projectCode) {
            listMM12[totalMM] = projectX['totalMM'];
            totalMMofMonth += projectX['totalMM'];
            listMM12[emp] = projectX['emp'];
            totalMMEMP += projectX['emp'];
            listMM12[con] = projectX['con'];
            totalCON += projectX['con'];
            listMM12.company = project?.company;
          }
        }
      }
      listMM12['totalMM'] = totalMMofMonth;
      listMM12['emp'] = totalMMEMP;
      listMM12['con'] = totalCON;
      result.push(listMM12);
    });
    sheet.addRows(result);
  }

  // sheet Project Budget Monitoring
  async _addMonthMMProjectMonitoring(startDate: Date, endDate: Date) {
    const currentDate = startDate;
    const allocations = await this._getAllocationInMonth(startDate, endDate);
    const contractHistory = await this.contractHistoryRepository.find({ where: { isActive: true } });
    const numberOfDay = differenceInDays(endDate, startDate) + 1;
    const users = await this.userRepository.find({
      // where: { deletedAt: null, isActive: true },
      relations: ['userProjects']
    });

    const projects = await this.projectRepository.find();
    const requests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThan(endDate),
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });

    const holidays = await this.ConfigHolidayRepository.find();
    const _newRow = (account: string, billable: string, project: string, type: string, work: number) => ({ account, billable, project, type, work });
    const rows = [];
    const _getDaysOT = (ots: RequestEntity[], contractHistory: ContractHistoryEntity) => {
      let result = { day: 0, statusContract: '' };
      if (contractHistory?.status === StatusContract?.COLLABORATORS) {
        result.statusContract = 'CON'
      } else if (contractHistory?.status === StatusContract?.PROBATIONARY_STAFF) {
        result.statusContract = 'TV'
      } else if (contractHistory?.status === StatusContract?.OFFICIAL_STAFF) {
        result.statusContract = 'EMP';
      }
      // Nếu không có ngày kết thúc của hợp đồng thì sẽ lấy ngày cuối tháng
      let endAt: number = contractHistory?.endAt ? contractHistory?.endAt?.getTime() : endDate.getTime()
      for (const ot of ots) {
        const inContract = contractHistory?.startAt?.getTime() <= ot?.startAt?.getTime() && ot?.startAt?.getTime() < endAt;
        if (inContract) {
          result.day += ot?.days
        }
      }
      return result;
    }

    const _getLeaveInDay = (leaves: RequestEntity[], day: Date) => {
      let leaveDay = 0;
      for (const leave of leaves) {
        if (leave?.days && leave?.startAt?.getDate() <= day?.getDate() && leave?.endAt?.getDate() >= day?.getDate()) {
          if (leave?.partialDay === RequestPartialTypes.FULL_DAY) {
            leaveDay += 1;
          } else if (leave?.partialDay === RequestPartialTypes.MORNING || leave?.partialDay === RequestPartialTypes.AFTERNOON) {
            leaveDay += 0.5;
          }
        }
      }
      return leaveDay;
    }
    users.forEach(user => {
      const contractHistoryUser = contractHistory.filter(item => item?.username === user?.username);
      const leaveRequests = requests.filter(request => request?.type == RequestTypes?.LEAVE && user?.id == request?.userId && request?.reason?.code !== ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE);
      const otRequests = requests.filter(request => request?.type == RequestTypes.OT && user?.id == request?.userId);
      user?.userProjects.forEach(userProject => {
        const allocationInProjects = allocations.filter(allocation => allocation?.userId === userProject?.userId && allocation?.projectId === userProject?.projectId);
        const leaveInProject = leaveRequests.filter(request => request?.projectId === userProject?.projectId);
        const otInProjects = otRequests.filter(request => request?.projectId === userProject?.projectId);
        let totalBillWorkDay1 = 0;
        let totalBillWorkDay2 = 0;
        let totalBillWorkDay3 = 0;
        let totalUnBillWorkDay1 = 0;
        let totalUnBillWorkDay2 = 0;
        let totalUnBillWorkDay3 = 0;
        allocationInProjects.forEach(allocationInProject => {
          // Loop days in month
          for (let i = 1; i <= numberOfDay; i++) {

            const currentDay = new Date(currentDate?.getFullYear(), currentDate?.getMonth(), i, 7, 0, 0);
            const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
            // nằm trong alocation
            const isAllocationInDay = currentDay?.getTime() >= new Date(allocationInProject?.startAt)?.getTime() && currentDay?.getTime() <= new Date(allocationInProject?.endAt)?.getTime();
            const isHoliday = this._checkHoliday(holidays, currentDay);
            const isBill = allocationInProject?.billable;
            const leaveInDay = (leaveInProject) ? _getLeaveInDay(leaveInProject, currentDay) : 0;
            if (!isSatOrSunday && !isHoliday && isAllocationInDay) {
              contractHistoryUser.forEach(v => {
                // Nếu không có ngày kết thúc của hợp đồng thì sẽ lấy ngày cuối tháng
                let endAt: number = v?.endAt ? v?.endAt?.getTime() : endDate.getTime();
                const inContract = isBefore(currentDay?.getTime(), endAt) && isBefore(v?.startAt?.getTime(), currentDay?.getTime())
                if (v.status === 'COLLABORATORS' && inContract && isBill) {
                  totalBillWorkDay1 = parseFloat((totalBillWorkDay1 + allocationInProject?.effort - leaveInDay).toFixed(1));
                } else if (v.status === 'PROBATIONARY_STAFF' && inContract && isBill) {
                  totalBillWorkDay2 = parseFloat((totalBillWorkDay2 + allocationInProject?.effort - leaveInDay).toFixed(1));
                } else if (v.status === 'OFFICIAL_STAFF' && inContract && isBill) {
                  totalBillWorkDay3 = parseFloat((totalBillWorkDay3 + allocationInProject?.effort - leaveInDay).toFixed(1));
                } else if (v.status === 'COLLABORATORS' && inContract && !isBill) {
                  totalUnBillWorkDay1 = parseFloat((totalUnBillWorkDay1 + allocationInProject?.effort).toFixed(1));
                } else if (v.status === 'PROBATIONARY_STAFF' && inContract && !isBill) {
                  totalUnBillWorkDay2 = parseFloat((totalUnBillWorkDay2 + allocationInProject?.effort).toFixed(1));
                } else if (v.status === 'OFFICIAL_STAFF' && inContract && !isBill) {
                  totalUnBillWorkDay3 = parseFloat((totalUnBillWorkDay3 + allocationInProject?.effort).toFixed(1));
                }
              })
            }
          }
        })

        if (allocationInProjects.length > 0) {
          if (totalBillWorkDay1 > 0) {
            rows.push(_newRow(user?.username, 'bill', allocationInProjects[0]?.project?.code, 'CON', totalBillWorkDay1,));
          }
          if (totalBillWorkDay2 > 0) {
            rows.push(_newRow(user?.username, 'bill', allocationInProjects[0]?.project?.code, 'TV', totalBillWorkDay2,));
          }
          if (totalBillWorkDay3 > 0) {
            rows.push(_newRow(user?.username, 'bill', allocationInProjects[0]?.project?.code, 'EMP', totalBillWorkDay3));
          }
          if (totalUnBillWorkDay1 > 0) {
            rows.push(_newRow(user?.username, 'unBill', allocationInProjects[0]?.project?.code, 'CON', totalUnBillWorkDay1,));
          }
          if (totalUnBillWorkDay2 > 0) {
            rows.push(_newRow(user?.username, 'unBill', allocationInProjects[0]?.project?.code, 'TV', totalUnBillWorkDay2,));
          }
          if (totalUnBillWorkDay3 > 0) {
            rows.push(_newRow(user?.username, 'unBill', allocationInProjects[0]?.project?.code, 'EMP', totalUnBillWorkDay3));
          }
        }

        const otRequestBill = otInProjects.filter(ot => ot?.reason?.code === ReasonOTCodes.CLIENT_1_OT ||
          ot?.reason?.code === ReasonOTCodes.CLIENT_2_OT ||
          ot?.reason?.code === ReasonOTCodes.CLIENT_3_OT);
        const otRequestUnBill = otInProjects.filter(ot => ot?.reason?.code === ReasonOTCodes.OT1 ||
          ot?.reason?.code === ReasonOTCodes.OT2 ||
          ot?.reason?.code === ReasonOTCodes.OT3);

        contractHistoryUser.forEach(c => {
          const getOTDayBill = _getDaysOT(otRequestBill, c);
          const daysOTBill = getOTDayBill?.day;
          const statusContractOTBill = getOTDayBill?.statusContract;
          if (otRequestBill.length > 0 && daysOTBill != 0) {
            rows.push(_newRow(user?.username, 'bill', otRequestBill[0]?.project?.code, statusContractOTBill, daysOTBill))
          }
          const getOTDayUnBill = _getDaysOT(otRequestUnBill, c);
          const daysOTUnBill = getOTDayUnBill?.day;
          const statusContractOTUnBill = getOTDayUnBill?.statusContract;
          if (otRequestUnBill.length > 0 && daysOTBill != 0) {
            rows.push(_newRow(user?.username, 'bill', otRequestUnBill[0]?.project?.code, statusContractOTUnBill, daysOTUnBill))
          }
        })
      })
    })

    rows.sort((row1, row2) => (row1.account >= row2?.account ? 1 : -1));
    // Convert to sheet Project Budget Monitoring
    const oneData = (projectCode: string, billPlan: number, billActual: number, effortUsage: number) => ({ projectCode, billPlan, billActual, effortUsage });
    const dataMMMonth = []
    let workDays = differenceInBusinessDays(addDays(endDate, 1), startDate);
    for (let i = 1; i <= numberOfDay; i++) {
      const currentDay = new Date(currentDate?.getFullYear(), currentDate?.getMonth(), i, 7, 0, 0);
      const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
      const isHoliday = this._checkHoliday(holidays, currentDay);
      if (!isSatOrSunday && isHoliday) {
        workDays = workDays - 1;
      }
    }

    projects.forEach(itemProject => {
      let billPlan: number = 0, billActual: number = 0, effortUsage: number = 0;
      rows.forEach(row => {
        const haveProject = itemProject?.code === row?.project;
        const isBill = row['billable'] === 'bill';
        const isCon = row['type'] === 'CON';
        if (haveProject && isBill) {
          billActual = billActual + row?.work;
        }
        if (haveProject && !isCon) {
          effortUsage = effortUsage + row?.work;
        }
      });
      billActual = Math.round((billActual / workDays) * 100) / 100;
      effortUsage = Math.round((effortUsage / workDays) * 100) / 100;
      dataMMMonth.push(oneData(itemProject?.code, billPlan, billActual, effortUsage));
    })
    return dataMMMonth;

  }

  // Add sheet Project Budget Monitoring
  async _addSheetProjectMonitoring(sheet: Worksheet, year: Date) {
    const projects = await this.projectRepository.find();
    const dataInYear = [];
    sheet.columns = SHEET_MM_COLUMNS;
    sheet.columns = [
      { header: '', key: 'projectCode' },
      { header: '', key: 'customer' },
      { header: '', key: 'leader' },
      { header: '', key: 'status' },
      { header: '', key: 'totalPlan' },
      { header: '', key: 'totalBilled' },
      { header: '', key: 'effortUsage' },
      { header: '', key: 'ee' },
      { header: `Jan-${year.getFullYear()}`, key: 'billPlan1' },
      { header: `Jan-${year.getFullYear()}`, key: 'billActual1' },
      { header: `Jan-${year.getFullYear()}`, key: 'effortUsage1' },
      { header: `Feb-${year.getFullYear()}`, key: 'billPlan2' },
      { header: `Feb-${year.getFullYear()}`, key: 'billActual2' },
      { header: `Feb-${year.getFullYear()}`, key: 'effortUsage2' },
      { header: `Mar-${year.getFullYear()}`, key: 'billPlan3' },
      { header: `Mar-${year.getFullYear()}`, key: 'billActual3' },
      { header: `Mar-${year.getFullYear()}`, key: 'effortUsage3' },
      { header: `Apr-${year.getFullYear()}`, key: 'billPlan4' },
      { header: `Apr-${year.getFullYear()}`, key: 'billActual4' },
      { header: `Apr-${year.getFullYear()}`, key: 'effortUsage4' },
      { header: `May-${year.getFullYear()}`, key: 'billPlan5' },
      { header: `May-${year.getFullYear()}`, key: 'billActual5' },
      { header: `May-${year.getFullYear()}`, key: 'effortUsage5' },
      { header: `Jun-${year.getFullYear()}`, key: 'billPlan6' },
      { header: `Jun-${year.getFullYear()}`, key: 'billActual6' },
      { header: `Jun-${year.getFullYear()}`, key: 'effortUsage6' },
      { header: `Jul-${year.getFullYear()}`, key: 'billPlan7' },
      { header: `Jul-${year.getFullYear()}`, key: 'billActual7' },
      { header: `Jul-${year.getFullYear()}`, key: 'effortUsage7' },
      { header: `Aug-${year.getFullYear()}`, key: 'billPlan8' },
      { header: `Aug-${year.getFullYear()}`, key: 'billActual8' },
      { header: `Aug-${year.getFullYear()}`, key: 'effortUsage8' },
      { header: `Sep-${year.getFullYear()}`, key: 'billPlan9' },
      { header: `Sep-${year.getFullYear()}`, key: 'billActual9' },
      { header: `Sep-${year.getFullYear()}`, key: 'effortUsage9' },
      { header: `Oct-${year.getFullYear()}`, key: 'billPlan10' },
      { header: `Oct-${year.getFullYear()}`, key: 'billActual10' },
      { header: `Oct-${year.getFullYear()}`, key: 'effortUsage10' },
      { header: `Nov-${year.getFullYear()}`, key: 'billPlan11' },
      { header: `Nov-${year.getFullYear()}`, key: 'billActual11' },
      { header: `Nov-${year.getFullYear()}`, key: 'effortUsage11' },
      { header: `Dec-${year.getFullYear()}`, key: 'billPlan12' },
      { header: `Dec-${year.getFullYear()}`, key: 'billActual12' },
      { header: `Dec-${year.getFullYear()}`, key: 'effortUsage12' },
    ];

    sheet.mergeCells('I1:K1]');
    sheet.mergeCells('L1:N1]');
    sheet.mergeCells('O1:Q1]');
    sheet.mergeCells('R1:T1]');
    sheet.mergeCells('U1:W1]');
    sheet.mergeCells('X1:Z1]');
    sheet.mergeCells('AA1:AC1]');
    sheet.mergeCells('AD1:AF1]');
    sheet.mergeCells('AG1:AI1]');
    sheet.mergeCells('AJ1:AL1]');
    sheet.mergeCells('AM1:AO1]');
    sheet.mergeCells('AP1:AR1]');
    sheet.getColumn(1).width = 20;

    for (let i = 0; i <= 11; i++) {
      const startDate = startOfMonth(year?.setMonth(i));
      const endDate = endOfMonth(year?.setMonth(i));
      const dataMMMonth = await this._addMonthMMProjectMonitoring(startDate, endDate);
      dataInYear.push(dataMMMonth);
    };

    const rowHead = {
      projectCode: 'Project Code', customer: 'Customer', leader: 'Leader', status: 'Status',
      totalPlan: 'Total Plan', totalBilled: 'Total Billed', effortUsage: 'Effort Usage', ee: 'EE',
      billPlan1: 'Bill Plan', billActual1: 'Bill Actual', effortUsage1: 'Effort Usage',
      billPlan2: 'Bill Plan', billActual2: 'Bill Actual', effortUsage2: 'Effort Usage',
      billPlan3: 'Bill Plan', billActual3: 'Bill Actual', effortUsage3: 'Effort Usage',
      billPlan4: 'Bill Plan', billActual4: 'Bill Actual', effortUsage4: 'Effort Usage',
      billPlan5: 'Bill Plan', billActual5: 'Bill Actual', effortUsage5: 'Effort Usage',
      billPlan6: 'Bill Plan', billActual6: 'Bill Actual', effortUsage6: 'Effort Usage',
      billPlan7: 'Bill Plan', billActual7: 'Bill Actual', effortUsage7: 'Effort Usage',
      billPlan8: 'Bill Plan', billActual8: 'Bill Actual', effortUsage8: 'Effort Usage',
      billPlan9: 'Bill Plan', billActual9: 'Bill Actual', effortUsage9: 'Effort Usage',
      billPlan10: 'Bill Plan', billActual10: 'Bill Actual', effortUsage10: 'Effort Usage',
      billPlan11: 'Bill Plan', billActual11: 'Bill Actual', effortUsage11: 'Effort Usage',
      billPlan12: 'Bill Plan', billActual12: 'Bill Actual', effortUsage12: 'Effort Usage',
    };
    const result = [];
    result.push(rowHead);
    projects.forEach(project => {
      const listMM12 = {
        projectCode: '', customer: '', leader: '', status: '',
        totalPlan: 0, totalBilled: 0, effortUsage: 0, ee: 0,
        billPlan1: 0, billActual1: 0, effortUsage1: 0,
        billPlan2: 0, billActual2: 0, effortUsage2: 0,
        billPlan3: 0, billActual3: 0, effortUsage3: 0,
        billPlan4: 0, billActual4: 0, effortUsage4: 0,
        billPlan5: 0, billActual5: 0, effortUsage5: 0,
        billPlan6: 0, billActual6: 0, effortUsage6: 0,
        billPlan7: 0, billActual7: 0, effortUsage7: 0,
        billPlan8: 0, billActual8: 0, effortUsage8: 0,
        billPlan9: 0, billActual9: 0, effortUsage9: 0,
        billPlan10: 0, billActual10: 0, effortUsage10: 0,
        billPlan11: 0, billActual11: 0, effortUsage11: 0,
        billPlan12: 0, billActual12: 0, effortUsage12: 0,
      }
      listMM12.projectCode = project?.code;
      let totalBilled = 0, totalEffortUsage = 0;
      for (let i = 0; i < dataInYear.length; i++) {
        const billActual = 'billActual' + (i + 1);
        const effortUsage = 'effortUsage' + (i + 1);
        for (let projectX of dataInYear[i]) {
          if (project?.code === projectX?.projectCode) {
            listMM12[billActual] = projectX['billActual'];
            totalBilled = parseFloat((totalBilled + projectX['billActual']).toFixed(2));
            listMM12[effortUsage] = projectX['effortUsage'];
            totalEffortUsage = parseFloat((totalEffortUsage + projectX['effortUsage']).toFixed(2));
          }
        }
      }
      listMM12['totalBilled'] = totalBilled;
      listMM12['effortUsage'] = totalEffortUsage;
      result.push(listMM12);
    });
    sheet.addRows(result);
  }

  __isSameDay(dateLeft: Date, dateRight: Date) {
    return (getYear(dateLeft) === getYear(dateRight)
      && getMonth(dateLeft) === getMonth(dateRight)
      && getDate(dateLeft) === getDate(dateRight))
  }

  __isInsideLeaveRequest(leave: RequestEntity, timeCheck: Date, partialDayCheck: string) {
    return (this.__isSameDay(leave?.startAt, timeCheck) || this.__isSameDay(leave?.endAt, timeCheck) || (isBefore(leave?.startAt, timeCheck) && isBefore(timeCheck, leave?.endAt)))
      && leave?.partialDay === partialDayCheck;
  }

  __checkErrorTimekeeping({ userTimekeepings, currentDate, dateCheck, item, dateInsert, users, requests, holidays }) {
    const data = [];
    const __newRow = (username?: string, inAt?: string, outAt?: string, time?: string, type?: string) => ({ username, inAt, outAt, time, type });
    for (const userTimekeeping of userTimekeepings) {
      const enroll = userTimekeeping?.enroll;
      const user = users.find((v: UserEntity) => v?.enroll === enroll);
      const requestOfUsers = requests.filter((v: RequestEntity) => v?.userId === user?.id);
      const times = userTimekeeping?.times;
      const dateCheckWithRequest = new Date(format(item, 'yyyy-MM-dd hh:mm:ss'));
      let inAt: Date, outAt: Date;
      let isError = true;
      let isNotCheckInButHaveLeave = true, isNotCheckOutButHaveLeave = true;
      let checkInAfterTenAm = false, checkOutBeforeFifteenPm = false;
      let checkInAfterTenAmAndHaveLeave = false, checkOutBeforeFifteenPmAndHaveLeave = false;
      let isHoliday = false;
      let late10amAndSoon15h30 = false;

      for (const time of times) {
        if (time?.inAt && ((getMonth(time?.inAt) + 1) === getMonth(currentDate) + 1 && getYear(time?.inAt) === getYear(currentDate)) && this.__isSameDay(dateCheck, time?.inAt)) {
          inAt = time?.inAt;
        }
        if (time?.outAt && ((getMonth(time?.outAt) + 1) === getMonth(currentDate) + 1 && getYear(time?.outAt) === getYear(currentDate)) && this.__isSameDay(dateCheck, time?.outAt)) {
          outAt = time?.outAt;
        }
      }

      if (!inAt && outAt) isNotCheckInButHaveLeave = false;
      if (inAt && !outAt) isNotCheckOutButHaveLeave = false;
      // check in request of user if timekeeping not have
      requestOfUsers && requestOfUsers.length > 0 && requestOfUsers && requestOfUsers.map(request => {
        if (this.__isInsideLeaveRequest(request, dateCheckWithRequest, RequestPartialTypes.FULL_DAY)) {
          isError = false;
        }
        /**
         * if checkIn or CheckOut and timekeeping not have then check of user request
         * not check in but have check out
         */
        if (getHours(request?.startAt) === TIME_START_LEAVE_REQUEST_MORNING && this.__isInsideLeaveRequest(request, dateCheck, RequestPartialTypes.MORNING) && !inAt && outAt) {
          isNotCheckInButHaveLeave = !isNotCheckInButHaveLeave;
        }
        if (getHours(request?.startAt) === TIME_START_LEAVE_REQUEST_AFTERNOON && this.__isInsideLeaveRequest(request, dateCheck, RequestPartialTypes.AFTERNOON) && inAt && !outAt) {
          isNotCheckOutButHaveLeave = !isNotCheckOutButHaveLeave;
        }
        /*
        *if checkIn after 10 am or CheckOut before 15:30 pm
        */
        if (inAt && ((getHours(new Date(inAt)) === AFTER_TEN_AM && getMinutes(new Date(inAt)) > 0) || (getHours(new Date(inAt)) > AFTER_TEN_AM))) {
          checkInAfterTenAm = true;
          if (getHours(request?.startAt) === TIME_START_LEAVE_REQUEST_MORNING && this.__isInsideLeaveRequest(request, dateCheck, RequestPartialTypes.MORNING)) {
            checkInAfterTenAmAndHaveLeave = true;
          }
        }
        if (outAt && ((getHours(new Date(outAt)) === BEFORE_FIFTEEN_THIRDTY_PM && getMinutes(new Date(outAt)) < 30) || (getHours(new Date(outAt)) < BEFORE_FIFTEEN_THIRDTY_PM))) {
          checkOutBeforeFifteenPm = true;
          if (getHours(request?.startAt) === TIME_START_LEAVE_REQUEST_AFTERNOON && this.__isInsideLeaveRequest(request, dateCheck, RequestPartialTypes.AFTERNOON)) {
            checkOutBeforeFifteenPmAndHaveLeave = true;
          }
        }
        /*
        * if have only record timekeeping so catch error late after 10am and soon 15h30.
        * if have leave request in morning or afternoon so catch not check out or check in.
        */
        if (((inAt && !outAt && ((getHours(new Date(inAt)) === AFTER_TEN_AM && getMinutes(new Date(inAt)) > 0) || (getHours(new Date(inAt)) > AFTER_TEN_AM))))
          || (outAt && !inAt && ((getHours(new Date(outAt)) === BEFORE_FIFTEEN_THIRDTY_PM && getMinutes(new Date(outAt)) < 30) || (getHours(new Date(outAt)) < BEFORE_FIFTEEN_THIRDTY_PM)))
        ) {
          late10amAndSoon15h30 = true;
          if (getHours(request?.startAt) === TIME_START_LEAVE_REQUEST_MORNING && this.__isInsideLeaveRequest(request, dateCheck, RequestPartialTypes.MORNING)) {
            late10amAndSoon15h30 = false;
          } else if (getHours(request?.startAt) === TIME_START_LEAVE_REQUEST_AFTERNOON && this.__isInsideLeaveRequest(request, dateCheck, RequestPartialTypes.AFTERNOON)) {
            late10amAndSoon15h30 = false;
          }
        }
      });

      const userInsert = user?.username;
      const inAtInsert = inAt ? format(new Date(inAt), 'yyyy-MM-dd HH:mm:ss') : '';
      const outAtInsert = outAt ? format(new Date(outAt), 'yyyy-MM-dd HH:mm:ss') : '';
      const timeInsert = !inAt && !outAt ? format(new Date(dateInsert), 'yyyy-MM-dd') : '';
      isHoliday = this._checkHoliday(holidays, dateInsert);

      if (!isNotCheckInButHaveLeave && userInsert && !isHoliday) {
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.NOT_CHECK_IN));
      }
      if (!isNotCheckOutButHaveLeave && userInsert && !isHoliday) {
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.NOT_CHECK_OUT));
      }
      if (!inAt && !outAt && isError && userInsert && !isHoliday) {
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST));
      }
      if (!checkInAfterTenAmAndHaveLeave && checkInAfterTenAm && userInsert && !isHoliday && inAt) {
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.ABSENT_MORNING_AND_NOT_HAVE_LEAVE));
      }
      if (!checkOutBeforeFifteenPmAndHaveLeave && checkOutBeforeFifteenPm && userInsert && !isHoliday && outAt) {
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.ABSENT_AFTERNOON_AND_NOT_HAVE_LEAVE));
      }
    }
    return data;
  }

  //add sheet error timekeeping
  async _addSheetError(sheet: Worksheet, currentDate: Date) {
    const users = await this.userRepository.find({ where: { isActive: true, flexibleTime: false } });
    const requests = await this.requestRepository.find({ where: { type: RequestTypes.LEAVE, status: RequestStatuses.APPROVED } });
    const holidays = await this.ConfigHolidayRepository.find();
    const data = [];
    const arrBusinessDate = [];
    const objAbsentTime: { username?: string, inAt?: Date, outAt?: Date, time?: Date, type?: string } = {};
    let userAbsents: typeof objAbsentTime[] = [];
    const userErrors: { enroll?: number, username?: string, fullname?: string, email?: string, timeErrors?: { time?: Date, type?: string }[], manager?: string, absent?: typeof userAbsents }[] = [];
    const userTimekeepings: { times: [{ inAt: Date, outAt: Date }], enroll: number }[] = [];
    const startDate = startOfMonth(currentDate);
    const date = getDate(new Date());
    const month = getMonth(new Date()) + 1;
    const year = getYear(new Date());
    let endDate = new Date();
    if ((getMonth(currentDate) + 1) === month && getYear(currentDate) === year) {
      endDate.setDate(endDate.getDate() - 1);
    } else {
      endDate = endOfMonth(currentDate)
    }
    const listTimekeeping = await this.timeKeepingRepository.find();
    const timekeeping = listTimekeeping.filter(v => (!v?.inAt || (v?.inAt && v.inAt.getTime() >= startDate.getTime())) && (!v?.outAt || (v?.outAt && v.outAt.getTime() <= endDate.getTime())))
    const errors = await this.errorRepository.find({
      where: {
        time: Between(startDate, endDate)
      }
    });
    const timekeepingErrors = await this.timeKeepingErrorRepository.find({
      where: {
        time: Between(startDate, endDate),
      }
    });
    // get business day in month
    for (let i = new Date(startDate); i <= endDate; i.setDate(i.getDate() + 1)) {
      let day = i.getDay();
      if (day != DayOfWeek.SUN && day != DayOfWeek.SAT) {
        arrBusinessDate.push(new Date(i));
      }
    }

    sheet.columns = [
      { header: 'ID', key: 'enroll' },
      { header: 'Account', key: 'username' },
      { header: 'Fullname', key: 'fullname' },
      { header: 'Mail', key: 'email' },
      { header: 'Đi trễ + Về sớm', key: 'lateAndSoon' },
      { header: 'Sau 10h', key: 'after10Am' },
      { header: 'Trước 15h30', key: 'before15h30' },
      { header: 'Không có dữ liệu vân tay', key: 'noFingerprintData' },
      { header: 'Vắng', key: 'absent' },
      { header: 'Manager', key: 'manager' },
      { header: 'Lý Do (member  note)', key: 'reason' },
      { header: 'Manager', key: 'managerConfirm' },
      { header: 'Xác nhận điều chỉnh từ admin', key: 'confirmToAdmin' },
      { header: 'Note', key: 'note' },
    ];
    sheet.getColumn(1).width = 5;
    sheet.getColumn(2).width = 15;
    sheet.getColumn(3).width = 25;
    sheet.getColumn(4).width = 25;
    sheet.getColumn(5).width = 25;
    sheet.getColumn(6).width = 25;
    sheet.getColumn(7).width = 25;
    sheet.getColumn(8).width = 25;
    sheet.getColumn(9).width = 25;
    sheet.getColumn(10).width = 15;
    sheet.getColumn(11).width = 30;
    sheet.getColumn(12).width = 15;
    sheet.getColumn(13).width = 25;
    sheet.getColumn(14).width = 30;

    timekeeping.forEach(tk => {
      if (userTimekeepings.find(v => v?.enroll === tk?.enroll)?.enroll) {
        userTimekeepings.find(v => v?.enroll === tk?.enroll)?.times.push({ inAt: tk?.inAt, outAt: tk?.outAt });
      } else {
        userTimekeepings.push({ times: [{ inAt: tk?.inAt, outAt: tk?.outAt }], enroll: tk?.enroll })
      }
    });

    // check user timekeeping or leave request?
    for (const item of arrBusinessDate) {
      const dateCheck = new Date(format(item, 'yyyy-MM-dd 00:00:00'));
      const dateInsert = new Date(format(item, 'yyyy-MM-dd'));
      const params = { userTimekeepings, currentDate, dateCheck, item, dateInsert, users, requests, holidays };

      if (year === getYear(dateCheck) && month === getMonth(dateCheck) + 1 && getDate(dateCheck) <= date) {
        userAbsents = userAbsents.concat(this.__checkErrorTimekeeping(params));
      }
      if (month !== getMonth(dateCheck) + 1) {
        userAbsents = userAbsents.concat(this.__checkErrorTimekeeping(params));
      }
    }

    for (let i = 0; i < errors.length; i++) {
      const time = new Date(errors[i]?.time);
      const user = users.find(v => v?.id === errors[i]?.userId && v?.isActive);

      if (getMonth(time) === getMonth(currentDate) && getYear(time) === getYear(currentDate) && user && getDay(time) !== DayOfWeek.SUN && getDay(time) !== DayOfWeek.SAT) {
        if (userErrors.find(v => v?.username === user?.username)?.username) {
          userErrors.find(v => v?.username === user?.username)?.timeErrors.push({ time: new Date(errors[i]?.time), type: errors[i].type });
        } else {
          userErrors.push({ timeErrors: [{ time: new Date(errors[i]?.time), type: errors[i].type }], username: user?.username, enroll: user?.enroll, fullname: user?.fullname, email: user?.email, manager: user?.manager, absent: [] })
        }
      }
    }

    for (const userAbsent of userAbsents) {
      const userError = userErrors.find(userErr => userErr?.username === userAbsent?.username);
      if (userError) {
        userErrors.find(userErr => userErr?.username === userAbsent?.username)?.absent.push(userAbsent);
      } else {
        const userErrorOnlyAbsent = users.find(userErr => userErr?.username === userAbsent?.username);
        userErrors.push({ timeErrors: [], username: userErrorOnlyAbsent?.username, enroll: userErrorOnlyAbsent?.enroll, fullname: userErrorOnlyAbsent?.fullname, email: userErrorOnlyAbsent?.email, manager: userErrorOnlyAbsent?.manager, absent: [userAbsent] });
      }
    }

    for (const v of userErrors) {
      const listUserTimekeepingErrors = timekeepingErrors.filter(error => error?.username === v?.username && error?.enroll === v?.enroll);
      const listErrorOfUser = v?.timeErrors;
      const absentOfUsers = v?.absent;
      const absentUsers: { time: Date, error: string }[] = [];
      const noFingerprintDatas: { time: Date, error: string }[] = [];
      const user = users.find(user => user?.enroll === v?.enroll);
      const leaveRequestOfUsers = requests.filter(leave => leave?.userId === user?.id && getMonth(new Date(leave?.startAt)) + 1 === month && getYear(new Date(leave?.startAt)) === year);
      // list late and soom after 10am and before 15h30
      const lateAndSoons = listErrorOfUser.filter(te => (getHours(new Date(te?.time)) < AFTER_TEN_AM
        || (getHours(new Date(te?.time)) === BEFORE_FIFTEEN_THIRDTY_PM && getMinutes(new Date(te?.time)) > 30)
        || (getHours(new Date(te?.time)) > BEFORE_FIFTEEN_THIRDTY_PM))
      );
      // list late after 10am 
      const errAfter10Ams = listErrorOfUser.filter(e => ((getHours(new Date(e?.time)) === AFTER_TEN_AM && getMinutes(new Date(e?.time)) > 0) || (getHours(new Date(e?.time)) > AFTER_TEN_AM && getHours(new Date(e?.time)) <= LUNCH_BREAK))
        && e?.type === TimekeepingError.LATE
      );
      // check leave of user if yes delete error
      leaveRequestOfUsers && leaveRequestOfUsers.length > 0 && leaveRequestOfUsers.map((leave) => {
        errAfter10Ams && errAfter10Ams.length > 0 && errAfter10Ams.map(({ time }, index) => {
          if (this.__isInsideLeaveRequest(leave, time, RequestPartialTypes.MORNING)) {
            errAfter10Ams.splice(index, 1);
          }
        });
      });
      // list soon before 15h30
      const errBefore15h30pPms = listErrorOfUser.filter(e => ((getHours(new Date(e?.time)) === BEFORE_FIFTEEN_THIRDTY_PM && getMinutes(new Date(e?.time)) < 30) || (getHours(new Date(e?.time)) < BEFORE_FIFTEEN_THIRDTY_PM && getHours(new Date(e?.time)) >= LUNCH_BREAK))
        && e?.type === TimekeepingError.SOON
      );
      // check leave of user if yes delete error
      leaveRequestOfUsers && leaveRequestOfUsers.length > 0 && leaveRequestOfUsers.map((leave) => {
        errBefore15h30pPms && errBefore15h30pPms.length > 0 && errBefore15h30pPms.map(({ time }, index) => {
          if (this.__isInsideLeaveRequest(leave, time, RequestPartialTypes.AFTERNOON)) {
            errBefore15h30pPms.splice(index, 1);
          }
        });
      });

      let listErrAfter10Am = [];
      let listErrBefore15h30 = [];
      let listLateAndSoon = [];
      let listUserAbsent = [];

      let after10Am = '';
      let before15h30 = '';
      let absent = '';
      let lateAndSoon = '';
      let userAbsent = '';
      let noFingerprintData = '';

      absentOfUsers && absentOfUsers.length > 0 && absentOfUsers.map((absentOfUser, index) => {
        if (absentOfUser?.type === TimekeepingError.NOT_CHECK_IN) {
          noFingerprintDatas.push({ time: new Date(absentOfUser?.outAt), error: TimekeepingError.NOT_CHECK_IN })
        }
        if (absentOfUser?.type === TimekeepingError.NOT_CHECK_OUT) {
          noFingerprintDatas.push({ time: new Date(absentOfUser?.inAt), error: TimekeepingError.NOT_CHECK_OUT })
        }
        if (absentOfUser?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST
          && !listUserTimekeepingErrors.find(v => isSameDay(v?.time, absentOfUser?.time) && v?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST)) {
          absentUsers.push({ time: new Date(absentOfUser?.time), error: TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST })
        }
        if (absentOfUser?.type === TimekeepingError.ABSENT_MORNING_AND_NOT_HAVE_LEAVE && errAfter10Ams.every(value => !isSameDay(value?.time, new Date(absentOfUser?.inAt)))) {
          errAfter10Ams.push({ time: new Date(absentOfUser?.inAt), type: TimekeepingError.LATE })
        }
        if (absentOfUser?.type === TimekeepingError.ABSENT_AFTERNOON_AND_NOT_HAVE_LEAVE && errBefore15h30pPms.every(value => !isSameDay(value?.time, new Date(absentOfUser?.outAt)))) {
          errBefore15h30pPms.push({ time: new Date(absentOfUser?.outAt), type: TimekeepingError.SOON })
        }
      });

      if (lateAndSoons && lateAndSoons.length > 0) {
        lateAndSoons.map((lateAndSoon) => {
          if (!listUserTimekeepingErrors.find(v => isSameDay(v?.time, lateAndSoon?.time) && v?.type === lateAndSoon?.type)) {
            listLateAndSoon.push(lateAndSoon);
          }
        });
      }
      if (absentUsers && absentUsers.length > 0) {
        absentUsers.map((absentUser) => {
          if (!listUserTimekeepingErrors.find(v => isSameDay(v?.time, new Date(absentUser?.time)) && v?.type === absentUser?.error)) {
            listUserAbsent.push(absentUser);
          }
        });
      }
      if (errAfter10Ams && errAfter10Ams.length > 0) {
        errAfter10Ams.map((errAfter10Am) => {
          if (!listUserTimekeepingErrors.find(v => isSameDay(v?.time, new Date(errAfter10Am?.time)) && v?.type === TimekeepingError.LATE_10AM)) {
            listErrAfter10Am.push(errAfter10Am);
          }
        });
      }
      if (errBefore15h30pPms && errBefore15h30pPms.length > 0) {
        errBefore15h30pPms.map((errBefore15h30pPm) => {
          if (!listUserTimekeepingErrors.find(v => isSameDay(v?.time, new Date(errBefore15h30pPm?.time)) && v?.type === TimekeepingError.SOON_15H30)) {
            listErrBefore15h30.push(errBefore15h30pPm);
          }
        });
      }
      if (listLateAndSoon && listLateAndSoon.length > 0) {
        lateAndSoon = `Số lỗi: ${listLateAndSoon.length} (Đi trễ + về sớm) \n${listLateAndSoon.sort((c1, c2) => c1?.time.getTime() - c2?.time?.getTime()).map(({ time }) => '+ ' + format(new Date(time), 'dd-MM-yyyy HH:mm:ss')).join(`\n`)}`;
      }
      if (noFingerprintDatas && noFingerprintDatas.length > 0) {
        noFingerprintData = `Số lỗi: ${noFingerprintDatas.length} (Không có dữ liệu vân tay) \n${noFingerprintDatas.sort((c1, c2) => c1?.time.getTime() - c2?.time?.getTime()).map((item) => '+ ' + `${format(new Date(item?.time), 'dd-MM-yyyy')} - ${item?.error}`).join(`\n`)}`;
      }
      if (listUserAbsent && listUserAbsent.length > 0) {
        absent = `Số lỗi: ${listUserAbsent.length} \n${listUserAbsent.sort((c1, c2) => c1?.time.getTime() - c2?.time?.getTime()).map(item => '+ ' + `${format(new Date(item?.time), 'dd-MM-yyyy')} - ${item?.error}`).join(`\n`)}`;
        userAbsent = `Số lỗi: ${listUserAbsent.length} (Vắng) \n${listUserAbsent.sort((c1, c2) => c1?.time.getTime() - c2?.time?.getTime()).map(item => '+ ' + `${format(new Date(item?.time), 'dd-MM-yyyy')} - ${item?.error}`).join(`\n`)}`;
      }
      if (listErrAfter10Am && listErrAfter10Am.length > 0) {
        after10Am = `Số lỗi: ${listErrAfter10Am.length} (Trễ sau 10h) \n${listErrAfter10Am.sort((c1, c2) => c1?.time.getTime() - c2?.time?.getTime()).map(({ time }) => '+ ' + format(new Date(time), 'dd-MM-yyyy HH:mm:ss')).join(`\n`)}`;
      }
      if (listErrBefore15h30 && listErrBefore15h30.length > 0) {
        before15h30 = `Số lỗi: ${listErrBefore15h30.length} (Về sớm trước 15h30) \n${listErrBefore15h30.sort((c1, c2) => c1?.time.getTime() - c2?.time?.getTime()).map(({ time }) => '+ ' + format(new Date(time), 'dd-MM-yyyy HH:mm:ss')).join(`\n`)}`;
      }

      data.push({
        enroll: v?.enroll,
        username: v?.username,
        fullname: v?.fullname,
        email: v?.email,
        lateAndSoon: listLateAndSoon.length,
        after10Am: listErrAfter10Am.length,
        before15h30: listErrBefore15h30.length,
        noFingerprintData: noFingerprintDatas.length,
        absent: listUserAbsent.length,
        manager: v?.manager,
        reason: '',
        managerConfirm: '',
        confirmToAdmin: '',
        note: `${lateAndSoon} \n${after10Am} \n${before15h30} \n${noFingerprintData} \n${userAbsent}`,
      });
    }
    data.sort((data1, data2) => (data1?.username >= data2?.username ? 1 : -1));
    sheet.addRows(data);
  }

  //add sheet error timekeeping
  async _addSheetAllocateBill(sheet: Worksheet, startDate: Date, endDate: Date) {
    const currentDate = startDate;
    const allocations = await this._getAllocationInMonth(startDate, endDate);
    const numberOfDay = differenceInDays(endDate, startDate) + 1;
    const contractHistory = await this.contractHistoryRepository.find({ where: { isActive: true } });
    const listUser = await this.userRepository.find({ relations: ['userProjects'] });
    const users = listUser.filter(user => (user?.isActive === true || (user?.isActive === false && allocations.some(v => v?.userId === user?.id))))

    const requests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThanOrEqual(endDate),
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });
    const departments = await this.departmentRepository.find({ select: ['id', 'code'] });
    const holidays = await this.ConfigHolidayRepository.find();
    const timekeeping = await this.timeKeepingRepository.find();
    const errors = await this.errorRepository.find();
    const data = [];

    sheet.columns = [
      { header: 'Account', key: 'account' },
      { header: 'Department', key: 'department' },
      { header: 'Bill', key: 'bill' },
      { header: 'Unbill', key: 'unbill' },
      { header: 'Nghỉ có phép', key: 'leavePaid' },
      { header: 'Nghỉ không phép', key: 'leaveUnpaid' },
    ];

    sheet.getColumn(1).width = 15;
    sheet.getColumn(2).width = 20;
    sheet.getColumn(5).width = 20;
    sheet.getColumn(6).width = 20;

    /*
     * check current day of user in any allocation
     */
    const _checkAllocationInDay = (allocations: AllocationEntity[], day: Date) => {
      const hasEffortInThisDate = (startAt, endAt) => day.getTime() >= new Date(startAt).getTime() && day.getTime() <= new Date(endAt).getTime();
      return allocations.some(allocation => hasEffortInThisDate(allocation?.startAt, allocation?.endAt));
    };
    const _getAllocateInDay = (allocations: AllocationEntity[], day: Date) => {
      let effortInDay = 0;
      const hasEffortInThisDate = (startAt, endAt) => day.getTime() >= new Date(startAt).getTime() && day.getTime() <= new Date(endAt).getTime();
      for (const allocate of allocations) {
        if (hasEffortInThisDate(allocate?.startAt, allocate?.endAt)) effortInDay = parseFloat((effortInDay + allocate?.effort).toFixed(1));
      }
      return effortInDay;
    }
    const _getLeaveInDay = (leaves: RequestEntity[], day: Date, projectId: string, effort: number) => {
      const morning = new Date(day); morning.setHours(9);
      const afternoon = new Date(day); afternoon.setHours(14);
      let leaveEffort = 0;
      for (const leave of leaves) {
        if (leave?.projectId === projectId
          && ((leave?.startAt.getTime() <= morning.getTime() && leave?.endAt.getTime() >= morning.getTime()) || (leave?.startAt.getTime() <= afternoon.getTime() && leave?.endAt.getTime() >= afternoon.getTime()))) {
          if (leave?.partialDay === RequestPartialTypes.FULL_DAY) {
            // leaveEffort += 1;
            leaveEffort = (effort === 0) ? leaveEffort : leaveEffort + 1;
          } else if ([RequestPartialTypes.MORNING.toString(), RequestPartialTypes.AFTERNOON].includes(leave?.partialDay)) {
            // leaveEffort += 0.5;
            leaveEffort = (effort === 0) ? leaveEffort : leaveEffort + 0.5;
          }
        };
      }
      return leaveEffort;
    }
    const _newRow = (account: string, department: string, bill: number, unbill: number, leavePaid: number, leaveUnpaid: number) => ({ account, department, bill, unbill, leavePaid, leaveUnpaid });
    const _newItem = (account: string, ot: string, project: string, department: string, type: string, work: number, projectId: string) => ({ account, ot, project, department, type, work, projectId });
    const _getDaysOT = (listOts: RequestEntity[], c: ContractHistoryEntity) => {
      let result = { day: 0, statusContract: '', bill: 0, unbill: 0 };
      let days = 0;
      let bill = 0;
      let unbill = 0;
      let statusContract = c?.status;
      let typeContract = '';
      switch (statusContract) {
        case StatusContract.COLLABORATORS:
          typeContract = 'CON';
          break;
        case StatusContract.PROBATIONARY_STAFF:
          typeContract = 'PRO';
          break;
        case StatusContract.OFFICIAL_STAFF:
          typeContract = 'EMP';
          break;
        default:
          break;
      }
      let endAt: number;
      if (c?.endAt) {
        endAt = c?.endAt?.getTime();
      } else {
        // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
        endAt = endDate.getTime();
      }
      listOts.filter(listOt => {
        const inContract = c?.startAt.getTime() <= listOt?.startAt?.getTime() && listOt?.startAt?.getTime() < endAt;
        return [ReasonOTCodes.CLIENT_1_OT.toString(), ReasonOTCodes.CLIENT_2_OT.toString(), ReasonOTCodes.CLIENT_3_OT.toString()].includes(listOt?.reason?.code) && inContract
      }).forEach(ot => { bill += ot?.days });
      listOts.filter(listOt => {
        const inContract = c?.startAt.getTime() <= listOt?.startAt?.getTime() && listOt?.startAt?.getTime() < endAt;
        return [ReasonOTCodes.OT1.toString(), ReasonOTCodes.OT2.toString(), ReasonOTCodes.OT3.toString()].includes(listOt?.reason?.code) && inContract
      }).forEach(ot => { unbill += ot?.days });
      result.day = days;
      result.bill = bill;
      result.unbill = unbill;
      result.statusContract = typeContract;
      return result;
    }
    const rows = []
    users.forEach(user => {
      let listWorkDays = [];
      const department = departments.find((department) => user?.departmentId === department?.id)?.code;
      const contractHistoryUser = contractHistory.filter(item => item?.username === user?.username);
      const leaveRequests = requests.filter(request => request?.type == RequestTypes.LEAVE && user?.id == request?.userId && request?.reason?.code !== ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE);
      const otRequest = requests.filter(request => request?.type == RequestTypes.OT && user?.id == request?.userId);
      /*calculate working days in each project */
      const userAllocations = allocations.filter(allocation => allocation?.userId == user?.id);
      // const leaveRequestInProjects = leaveRequests.filter(leave => leave?.projectId === userProject?.projectId);
      let totalLeave = 0;
      let totalActualWorkDayBill = 0;
      let totalActualWorkDayUnBill = 0;
      let totalLeavePaid = 0;
      let totalLeaveUnPaid = 0;
      let totalActualWorkDay1 = 0;
      let totalActualWorkDay2 = 0;
      let totalActualWorkDay3 = 0;
      userAllocations.forEach(userAllocation => {
        for (let i = 1; i <= numberOfDay; i++) {
          // 30 ngày trong tháng
          const currentDay = new Date(currentDate?.getFullYear(), currentDate?.getMonth(), i, 7, 0, 0);
          // Chủ nhật và thứ bảy
          const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
          // Nằm trong ngày allocation
          const isAllocationInDay = currentDay?.getTime() >= new Date(userAllocation?.startAt)?.getTime() && currentDay?.getTime() <= new Date(userAllocation?.endAt)?.getTime();
          // check ngày holiday
          const isHoliday = this._checkHoliday(holidays, currentDay);

          let effort = 0;

          if (isAllocationInDay) {
            effort = userAllocation?.effort;
          }

          const leaveDays = _getLeaveInDay(leaveRequests, currentDay, userAllocation?.projectId, effort) ?? 0;
          // old
          if (!isSatOrSunday && !isHoliday && isAllocationInDay) {
            // totalActualWorkDay += allocationInProject.effort;

            contractHistoryUser.forEach(v => {
              let endAt;
              if (v?.endAt) {
                endAt = v?.endAt?.getTime();
              } else {
                // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
                endAt = endDate.getTime();
              }
              const inContract = isBefore(currentDay?.getTime(), endAt) && isBefore(v?.startAt?.getTime(), currentDay?.getTime())
              //kiểm tra có phải ctv không
              if (userAllocation?.billable && inContract) {
                totalActualWorkDayBill = parseFloat((totalActualWorkDayBill + userAllocation?.effort - leaveDays).toFixed(1));
                //kiểm tra có phải thử việc không
              } else if ((!userAllocation?.billable) && inContract) {
                totalActualWorkDayUnBill = parseFloat((totalActualWorkDayUnBill + userAllocation?.effort - leaveDays).toFixed(1));
                //Kiểm tra có phải nv chính thức không.
              }
            })
          }
        }
      })

      contractHistoryUser.forEach(c => {
        // const inContract = 
        const otDay = _getDaysOT(otRequest, c);
        totalActualWorkDayBill += otDay.bill;
        totalActualWorkDayUnBill += otDay.unbill;
      })

      /* calculate working days in daily */
      for (let i = 1; i <= numberOfDay; i++) {
        let effortInDay = 0;
        const currentDay = new Date(currentDate?.getFullYear(), currentDate?.getMonth(), i, 7, 0, 0);
        const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
        const isAllocationInDay = _checkAllocationInDay(userAllocations, currentDay);
        effortInDay = _getAllocateInDay(userAllocations, currentDay);
        const isHoliday = this._checkHoliday(holidays, currentDay);

        if (!isSatOrSunday && (effortInDay < 1) && !isHoliday) {
          contractHistoryUser.forEach(v => {
            // Nếu không có ngày kết thúc của hợp đồng thì sẽ lấy ngày cuối tháng
            let endAt = v?.endAt ? v?.endAt?.getTime() : endDate.getTime();
            const inContract = (currentDay?.getTime() <= (endAt)) && (v?.startAt?.getTime() <= currentDay?.getTime())
            //kiểm tra có phải ctv không
            if (inContract) {
              totalActualWorkDayUnBill += parseFloat((1 - effortInDay).toFixed(1));
            }
          })
        }
      }
      /**
       * calculate leave day paid
      */

      const leavepaids = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code !== ReasonLeaveCodes.WITHOUT_PAY_LEAVE &&
        leaveRequest?.reason?.code !== ReasonLeaveCodes.SICK_LEAVE &&
        leaveRequest?.reason?.code !== ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE &&
        leaveRequest?.reason?.code !== ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE &&
        leaveRequest?.reason?.code !== ReasonLeaveCodes.MATERNITY_LEAVE
      );

      leavepaids.forEach(leavepaid => {
        contractHistoryUser.forEach(v => {
          let endAt: number;
          if (v?.endAt) {
            endAt = v?.endAt?.getTime();
          } else {
            // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
            endAt = endDate.getTime();
          }
          const inContract = leavepaid?.startAt?.getTime() >= v?.startAt?.getTime() && leavepaid?.startAt?.getTime() <= endAt;
          if (inContract) {
            return totalLeavePaid += leavepaid?.days;
          }
        })
      })

      /**
       * calculate leave day unpaid
      */
      const leaveUnpaids = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code === ReasonLeaveCodes.WITHOUT_PAY_LEAVE ||
        leaveRequest?.reason?.code === ReasonLeaveCodes.SICK_LEAVE ||
        leaveRequest?.reason?.code === ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE ||
        leaveRequest?.reason?.code === ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE ||
        leaveRequest?.reason?.code === ReasonLeaveCodes.MATERNITY_LEAVE
      );

      leaveUnpaids.forEach(leaveUnpaid => {
        contractHistoryUser.forEach(v => {
          let endAt: number = v?.endAt ? v?.endAt?.getTime() : endDate.getTime()
          const inContract = leaveUnpaid?.startAt?.getTime() >= v?.startAt?.getTime() && leaveUnpaid?.startAt?.getTime() <= endAt;
          if (v?.status === StatusContract.COLLABORATORS && inContract) {
            return totalLeaveUnPaid += leaveUnpaid?.days;
          }
        })
      });

      rows.push(_newRow(user?.username, department, totalActualWorkDayBill, totalActualWorkDayUnBill, totalLeavePaid, totalLeaveUnPaid));
    })

    rows.sort((row1, row2) => (row1?.account >= row2?.account ? 1 : -1));
    sheet.addRows(rows);
  }

  // sheet MM by PM
  async _addMonthMMByPM(startDate: Date, endDate: Date, listUser: UserEntity[], userProjects: UserProjectEntity[], projects: ProjectEntity[], contractHistory: ContractHistoryEntity[]) {
    const currentDate = startDate;
    const allocations = await this._getAllocationInMonth(startDate, endDate);
    const numberOfDay = differenceInDays(endDate, startDate) + 1;
    const users = listUser.filter(user => (user?.isActive === true || (user?.isActive === false && allocations.some(v => v?.userId === user?.id))))

    const requests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThan(endDate),
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });

    const holidays = await this.ConfigHolidayRepository.find();
    const _newItem = (userId: string, username: string, project: string, emp: number, pro: number, con: number) => ({ userId, username, project, emp, pro, con });
    const _getLeaveInDay = (leaves: RequestEntity[], day: Date, projectId: string, userId: string, effort: number) => {
      const morning = new Date(day); morning.setHours(9);
      const afternoon = new Date(day); afternoon.setHours(14);
      let leaveEffort = 0;
      for (const leave of leaves) {
        if (leave?.projectId === projectId && leave?.userId === userId
          && ((leave?.startAt.getTime() <= morning.getTime() && leave?.endAt.getTime() >= morning.getTime()) || (leave?.startAt.getTime() <= afternoon.getTime() && leave?.endAt.getTime() >= afternoon.getTime()))) {
          if (leave?.partialDay === RequestPartialTypes.FULL_DAY) {
            leaveEffort = (effort === 0) ? leaveEffort : leaveEffort + 1;
          } else if ([RequestPartialTypes.MORNING.toString(), RequestPartialTypes.AFTERNOON].includes(leave?.partialDay)) {
            leaveEffort = (effort === 0) ? leaveEffort : leaveEffort + 0.5;
          }
        };
      }
      return leaveEffort;
    }
    const rows = []

    userProjects.forEach(userProject => {
      const leaveInProject = requests.filter(request => request?.type === RequestTypes.LEAVE && userProject?.projectId === request?.projectId && request?.reason?.code !== ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE)
      const otRequests = requests.filter(request => request?.type === RequestTypes.OT && userProject?.projectId === request?.projectId);
      const allocationInProjects = allocations.filter(allocation => allocation?.projectId === userProject?.projectId);
      const project = projects.find(p => p?.id === userProject?.projectId);
      const user = users.find(u => u?.id === userProject?.userId);
      let totalActualWorkDayCon = 0;
      let totalActualWorkDayPro = 0;
      let totalActualWorkDayEmp = 0;
      allocationInProjects.forEach(allocationInProject => {
        const contractHistoryUser = contractHistory.filter(c => c?.userId === allocationInProject?.userId)
        //Loop 30 days
        for (let i = 1; i <= numberOfDay; i++) {
          const currentDay = new Date(currentDate?.getFullYear(), currentDate?.getMonth(), i, 7, 0, 0);
          const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
          const isAllocationInDay = currentDay?.getTime() >= new Date(allocationInProject?.startAt)?.getTime() && currentDay?.getTime() <= new Date(allocationInProject?.endAt)?.getTime();
          const isHoliday = this._checkHoliday(holidays, currentDay);
          let effort = 0;

          if (isAllocationInDay) {
            effort = allocationInProject?.effort;
          }
          const leaveInDay = (leaveInProject) ? _getLeaveInDay(leaveInProject, currentDay, allocationInProject?.projectId, allocationInProject?.userId, effort) : 0;

          if (!isSatOrSunday && !isHoliday && isAllocationInDay) {
            contractHistoryUser.forEach(v => {
              let endAt;
              if (v?.endAt) {
                endAt = v?.endAt?.getTime();
              } else {
                // Nếu không có ngày kết thúc cảu hợp đồng thì sẽ lấy ngày cuối tháng
                endAt = endDate.getTime();
              }
              const inContract = isBefore(currentDay?.getTime(), endAt) && isBefore(v?.startAt?.getTime(), currentDay?.getTime())
              if (v.status === StatusContract.COLLABORATORS && inContract) { // Kiểm tra có phải ctv không
                totalActualWorkDayCon += (allocationInProject?.effort - leaveInDay);
              } else if (v.status === StatusContract.PROBATIONARY_STAFF && inContract) { // Kiểm tra có phải thử việc không
                totalActualWorkDayPro += (allocationInProject?.effort - leaveInDay);
              } else if (v.status === StatusContract.OFFICIAL_STAFF && inContract) { // Kiểm tra có phải nv chính thức không.
                totalActualWorkDayEmp += (allocationInProject?.effort - leaveInDay);
              }
            })
          }
        }
      })

      // Tính OT
      project?.userProjects?.forEach(userInProject => {
        const contractHistoryUserInProject = contractHistory.filter(c => c?.userId === userInProject?.userId)
        contractHistoryUserInProject.forEach(c => {
          let endAt;
          // if (c?.endAt) {
          //   endAt = c?.endAt?.getTime();
          // } else { // Nếu không có ngày kết thúc của hợp đồng thì sẽ lấy ngày cuối tháng
          //   endAt = endDate.getTime();
          // }
          endAt = c?.endAt ? c?.endAt?.getTime() : endDate.getTime()

          otRequests.filter(otRequest => { c?.startAt.getTime() <= otRequest?.startAt?.getTime() && otRequest?.startAt?.getTime() < endAt }).forEach(ot => {
            if (c.status === StatusContract.COLLABORATORS) { // Kiểm tra có phải ctv không
              totalActualWorkDayCon += ot?.days;
            } else if (c.status === StatusContract.PROBATIONARY_STAFF) { // Kiểm tra có phải thử việc không
              totalActualWorkDayPro += ot?.days;
            } else if (c.status === StatusContract.OFFICIAL_STAFF) { // Kiểm tra có phải nv chính thức không.
              totalActualWorkDayEmp += ot?.days;
            }
          });
        })
      })
      if (user && project) {
        rows.push(_newItem(user?.id, user?.username, project?.code, totalActualWorkDayEmp, totalActualWorkDayPro, totalActualWorkDayCon));
      }
    })
    // Convert to sheet MM by PM
    const oneData = (username: string, totalMM: number, emp: number, con: number) => ({ username, totalMM, emp, con });
    const dataMMMonth = []
    const workDays = differenceInBusinessDays(addDays(endDate, 1), startDate);
    users.forEach(user => {
      let totalMM: number = 0, emp: number = 0, con: number = 0;
      rows.forEach(row => {
        const haveUser = user?.id === row?.userId;
        if (haveUser) {
          con = parseFloat((con + row?.con).toFixed(2));
          emp = parseFloat((emp + row?.emp + row?.pro).toFixed(2));
        }
      });
      emp = Math.round((emp / workDays) * 100) / 100;
      con = Math.round((con / workDays) * 100) / 100;
      totalMM = emp + con;
      dataMMMonth.push(oneData(user?.username, totalMM, emp, con));
    })
    return dataMMMonth;
  }

  //add sheet MM by pm 
  async _addSheetMMByPM(sheet: Worksheet, year: Date) {
    const projects = await this.projectRepository.find({ relations: ['userProjects'] });
    const users = await this.userRepository.find();
    const userProjects = await this.userProjectRepository.find({ where: { roleInProject: UserRoleInProject.PM } })
    const contractHistory = await this.contractHistoryRepository.find({ where: { isActive: true } });
    const listUser = await this.userRepository.find({ relations: ['userProjects'] });

    const dataInYear = [];
    sheet.columns = SHEET_MM_PM_COLUMNS;

    sheet.mergeCells('E1:G1]');
    sheet.mergeCells('H1:J1]');
    sheet.mergeCells('K1:M1]');
    sheet.mergeCells('N1:P1]');
    sheet.mergeCells('Q1:S1]');
    sheet.mergeCells('T1:V1]');
    sheet.mergeCells('W1:Y1]');
    sheet.mergeCells('Z1:AB1]');
    sheet.mergeCells('AC1:AE1]');
    sheet.mergeCells('AF1:AH1]');
    sheet.mergeCells('AI1:AK1]');
    sheet.mergeCells('AL1:AN1]');
    sheet.mergeCells('AO1:AQ1]');
    sheet.getColumn(1).width = 20;

    for (let i = 0; i <= 11; i++) {
      const startDate = startOfMonth(year?.setMonth(i));
      const endDate = endOfMonth(year?.setMonth(i));
      const dataMMMonth = await this._addMonthMMByPM(startDate, endDate, listUser, userProjects, projects, contractHistory);
      dataInYear.push(dataMMMonth);
    };

    const rowHead = { pm: 'Project manager', company: 'LTS', leader: 'Leader', status: 'Status', totalMM: 'Total MM', emp: 'EMP', con: 'CON', totalMM1: 'Total MM', emp1: 'EMP', con1: 'CON', totalMM2: 'Total MM', emp2: 'EMP', con2: 'CON', totalMM3: 'Total MM', emp3: 'EMP', con3: 'CON', totalMM4: 'Total MM', emp4: 'EMP', con4: 'CON', totalMM5: 'Total MM', emp5: 'EMP', con5: 'CON', totalMM6: 'Total MM', emp6: 'EMP', con6: 'CON', totalMM7: 'Total MM', emp7: 'EMP', con7: 'CON', totalMM8: 'Total MM', emp8: 'EMP', con8: 'CON', totalMM9: 'Total MM', emp9: 'EMP', con9: 'CON', totalMM10: 'Total MM', emp10: 'EMP', con10: 'CON', totalMM11: 'Total MM', emp11: 'EMP', con11: 'CON', totalMM12: 'Total MM', emp12: 'EMP', con12: 'CON' };
    const result = [];
    result.push(rowHead);
    users.forEach(user => {
      let isExist = false;
      const listMM12 = { pm: '', company: '', leader: '', status: '', totalMM: 0, emp: 0, con: 0, totalMM1: 0, emp1: 0, con1: 0, totalMM2: 0, emp2: 0, con2: 0, totalMM3: 0, emp3: 0, con3: 0, totalMM4: 0, emp4: 0, con4: 0, totalMM5: 0, emp5: 0, con5: 0, totalMM6: 0, emp6: 0, con6: 0, totalMM7: 0, emp7: 0, con7: 0, totalMM8: 0, emp8: 0, con8: 0, totalMM9: 0, emp9: 0, con9: 0, totalMM10: 0, emp10: 0, con10: 0, totalMM11: 0, emp11: 0, con11: 0, totalMM12: 0, emp12: 0, con12: 0 };
      listMM12.pm = user?.username;
      let totalMMofMonth = 0, totalMMEMP = 0, totalCON = 0;
      for (let i = 0; i < dataInYear.length; i++) {
        const emp = 'emp' + (i + 1);
        const totalMM = 'totalMM' + (i + 1);
        const con = 'con' + (i + 1);
        for (let dataInMonth of dataInYear[i]) {
          if (user?.username === dataInMonth?.username) {
            isExist = true;
            listMM12[totalMM] = dataInMonth['totalMM'];
            totalMMofMonth += dataInMonth['totalMM'];
            listMM12[emp] = dataInMonth['emp'];
            totalMMEMP += dataInMonth['emp'];
            listMM12[con] = dataInMonth['con'];
            totalCON += dataInMonth['con'];
            listMM12.company = '';
          }
        }
      }
      listMM12['totalMM'] = totalMMofMonth;
      listMM12['emp'] = totalMMEMP;
      listMM12['con'] = totalCON;
      if (userProjects.find(up => user?.id === up?.userId)) result.push(listMM12);
    });
    sheet.addRows(result);
  }

  async download(res: Response, date: string, contractType: string) {
    const currentDate = new Date(date);
    const dateCheck = new Date(date);
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate);
    const book = new Workbook();

    console.time('process => Allocation');
    const sheet = book.addWorksheet('Allocation');
    await this._addSheetAllocation(sheet, startDate, endDate);
    console.timeEnd('process => Allocation');

    console.time('process => ThuyCoi');
    const thuyCoi = book.addWorksheet('ThuyCoi');
    await this._addSheetWorkDayInMonth(thuyCoi, startDate, endDate, contractType);
    console.timeEnd('process => ThuyCoi');

    console.time('process => MM');
    const sheetMM = book.addWorksheet('MM');
    await this._addSheetMM(sheetMM, currentDate);
    console.timeEnd('process => MM');

    console.time('process => Project Monitoring');
    const sheetProjectMoni = book.addWorksheet('Project Budget Monitoring');
    await this._addSheetProjectMonitoring(sheetProjectMoni, dateCheck);
    console.timeEnd('process => Project Monitoring');

    console.time('process => Allocate bill unbill');
    const sheetAllocateBill = book.addWorksheet('Allocate bill unbill');
    await this._addSheetAllocateBill(sheetAllocateBill, startDate, endDate);
    console.timeEnd('process => Allocate bill unbill');

    console.time('process => MM by PM');
    const sheetMMByPM = book.addWorksheet('MM by PM');
    await this._addSheetMMByPM(sheetMMByPM, currentDate);
    console.timeEnd('process => MM by PM');

    const filename = `${currentDate.getMonth() + 1}_${currentDate.getFullYear()}_allocation.xlsx`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=' + filename,
    });
    await book.xlsx.write(res);
    res.end();
  }

  // add sheet resource-dashboard
  async __addSheetResourchDashboard(sheet: Worksheet, currentDate: string) {
    const data = [];
    const arrElement = [];
    const date = new Date(currentDate);
    const startMonthOfYear = 1;
    const endMonthOfCurrent = getMonth(date) + 1;
    const bill = ['EMP', 'CON', 'Billable', 'Unbillable', 'Unallocated', 'EE'];
    const listDepartment = [UserDepartment.ANNO, UserDepartment.LA, UserDepartment.TEST, UserDepartment.DEV]; //

    const [users, contracts, allocates, requests, reasons] = await Promise.all([
      this.userRepository.find(),
      this.contractRepository.find(),
      this.allocationRepository.find(),
      this.requestRepository.find(),
      this.reasonRepository.find()
    ])

    for (let i = startMonthOfYear; i <= endMonthOfCurrent; i++) {
      const currDate = new Date(currentDate);
      currDate.setMonth(i - 1);
      const formatToString = format(currDate, 'yyyy-MM');
      for (const department of listDepartment) {
        const departments = await this.departmentRepository.find({ where: { code: department } });
        let emp = 0, con = 0, billable = 0, unBillable = 0, unAllocated = 0, ee = 0;
        for (const item of departments) {
          const params = { monthYear: formatToString, departmentId: item?.id };
          const allocateBillAndUnbill = await this.getAllocationBillable(params, users, contracts, allocates, requests, reasons);
          const { allocateBill, allocateUnBill, allocateEMP, allocateCON, unAllocate, businessDays } = allocateBillAndUnbill;
          emp = parseFloat((emp + allocateEMP / businessDays).toFixed(2));
          con = parseFloat((con + allocateCON / businessDays).toFixed(2));
          billable = parseFloat((billable + allocateBill / businessDays).toFixed(2));
          unBillable = parseFloat((unBillable + allocateUnBill / businessDays).toFixed(2));
          unAllocated = parseFloat((unAllocated + unAllocate / businessDays).toFixed(2));
        }

        ee = parseFloat((billable / (billable + unBillable) * 100).toFixed(2));
        const eeConvertPercent = `${ee || 0}%`;
        arrElement.push({ department, month: i, bill: { 0: emp, 1: con, 2: billable, 3: unBillable, 4: unAllocated, 5: eeConvertPercent } });
      }
    }

    bill.map((v, index) => {
      listDepartment.map(department => {
        let objDefault = {};
        const obj = {
          department: department,
          bill: v,
          dataJan: arrElement.find(v => v?.month === 1 && department === v?.department)?.bill[index] ?? 0,
          dataFeb: arrElement.find(v => v?.month === 2 && department === v?.department)?.bill[index] ?? 0,
          dataMar: arrElement.find(v => v?.month === 3 && department === v?.department)?.bill[index] ?? 0,
          dataApr: arrElement.find(v => v?.month === 4 && department === v?.department)?.bill[index] ?? 0,
          dataMay: arrElement.find(v => v?.month === 5 && department === v?.department)?.bill[index] ?? 0,
          dataJun: arrElement.find(v => v?.month === 6 && department === v?.department)?.bill[index] ?? 0,
          dataJul: arrElement.find(v => v?.month === 7 && department === v?.department)?.bill[index] ?? 0,
          dataAug: arrElement.find(v => v?.month === 8 && department === v?.department)?.bill[index] ?? 0,
          dataSep: arrElement.find(v => v?.month === 9 && department === v?.department)?.bill[index] ?? 0,
          dataOct: arrElement.find(v => v?.month === 10 && department === v?.department)?.bill[index] ?? 0,
          dataNov: arrElement.find(v => v?.month === 11 && department === v?.department)?.bill[index] ?? 0,
          dataDec: arrElement.find(v => v?.month === 12 && department === v?.department)?.bill[index] ?? 0,
        };
        objDefault = { ...obj };
        data.push(objDefault);
      });
    });

    sheet.columns = [
      { header: 'Department', key: 'department' },
      { header: '', key: 'bill' },
      { header: 'Jan', key: 'dataJan' },
      { header: 'Feb', key: 'dataFeb' },
      { header: 'Mar', key: 'dataMar' },
      { header: 'Apr', key: 'dataApr' },
      { header: 'May', key: 'dataMay' },
      { header: 'Jun', key: 'dataJun' },
      { header: 'Jul', key: 'dataJul' },
      { header: 'Aug', key: 'dataAug' },
      { header: 'Sep', key: 'dataSep' },
      { header: 'Oct', key: 'dataOct' },
      { header: 'Nov', key: 'dataNov' },
      { header: 'Dec', key: 'dataDec' },
    ];

    sheet.getColumn(1).width = 15;
    sheet.getColumn(2).width = 15;

    data.sort((data1, data2) => (data1?.department >= data2?.department ? 1 : -1));
    sheet.addRows(data);
  }

  async exportResourceDashboard(res: Response, date: string) {
    const currentDate = new Date(date);
    const book = new Workbook();

    const sheetError = book.addWorksheet('Resource-dashboard');
    await this.__addSheetResourchDashboard(sheetError, date);

    const filename = `${currentDate.getMonth() + 1}_${currentDate.getFullYear()} - Resource-dashboard.xlsx`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=' + filename,
    });
    await book.xlsx.write(res);
    res.end();
  }

  async errorInMonth(inputDate: string) {
    const currentDate = new Date(inputDate);
    const users = await this.userRepository.find({ where: { isActive: true, flexibleTime: false } });
    const timekeeping = await this.timeKeepingRepository.find();
    const requests = await this.requestRepository.find({ where: { type: RequestTypes.LEAVE, status: RequestStatuses.APPROVED } });
    const errors = await this.errorRepository.find();
    const holidays = await this.ConfigHolidayRepository.find();
    const data = [];
    const arrBusinessDate = [];
    const objAbsentTime: { username?: string, inAt?: Date, outAt?: Date, time?: Date, type?: string } = {};
    let userAbsents: typeof objAbsentTime[] = [];
    const userErrors: { enroll?: number, username?: string, fullname?: string, email?: string, timeErrors?: { time?: Date, type?: string }[], manager?: string, absent?: typeof userAbsents }[] = [];
    const userTimekeepings: { times: [{ inAt: Date, outAt: Date }], enroll: number }[] = [];
    const startDate = startOfMonth(currentDate);
    const date = getDate(new Date());
    const month = getMonth(new Date()) + 1;
    const year = getYear(new Date());
    let endDate = new Date();
    if ((getMonth(currentDate) + 1) === month && getYear(currentDate) === year) {
      endDate.setDate(endDate.getDate() - 1);
    } else {
      endDate = endOfMonth(currentDate)
    }

    // get business day in month
    for (let i = new Date(startDate); i <= endDate; i.setDate(i.getDate() + 1)) {
      let day = i.getDay();
      if (day != DayOfWeek.SUN && day != DayOfWeek.SAT) {
        arrBusinessDate.push(new Date(i));
      }
    }

    timekeeping.forEach(tk => {
      if (userTimekeepings.find(v => v?.enroll === tk?.enroll)?.enroll) {
        userTimekeepings.find(v => v?.enroll === tk?.enroll)?.times.push({ inAt: tk?.inAt, outAt: tk?.outAt });
      } else {
        userTimekeepings.push({ times: [{ inAt: tk?.inAt, outAt: tk?.outAt }], enroll: tk?.enroll })
      }
    });

    // check user timekeeping or leave request?
    for (const item of arrBusinessDate) {
      const dateCheck = new Date(format(item, 'yyyy-MM-dd 00:00:00'));
      const dateInsert = new Date(format(item, 'yyyy-MM-dd'));
      const params = { userTimekeepings, currentDate, dateCheck, item, dateInsert, users, requests, holidays };

      if (year === getYear(dateCheck) && month === getMonth(dateCheck) + 1 && getDate(dateCheck) <= date) {
        userAbsents = userAbsents.concat(this.__checkErrorTimekeeping(params));
      }
      if (month !== getMonth(dateCheck) + 1) {
        userAbsents = userAbsents.concat(this.__checkErrorTimekeeping(params));
      }
    }

    for (let i = 0; i < errors.length; i++) {
      const time = new Date(errors[i]?.time);
      const user = users.find(v => v?.id === errors[i]?.userId && v?.isActive);

      if (getMonth(time) === getMonth(currentDate) && getYear(time) === getYear(currentDate) && user && getDay(time) !== DayOfWeek.SUN && getDay(time) !== DayOfWeek.SAT) {
        if (userErrors.find(v => v?.username === user?.username)?.username) {
          userErrors.find(v => v?.username === user?.username)?.timeErrors.push({ time: new Date(errors[i]?.time), type: errors[i].type });
        } else {
          userErrors.push({ timeErrors: [{ time: new Date(errors[i]?.time), type: errors[i].type }], username: user?.username, enroll: user?.enroll, fullname: user?.fullname, email: user?.email, manager: user?.manager, absent: [] })
        }
      }
    }

    for (const userAbsent of userAbsents) {
      const userError = userErrors.find(userErr => userErr?.username === userAbsent?.username);
      if (userError) {
        userErrors.find(userErr => userErr?.username === userAbsent?.username)?.absent.push(userAbsent);
      } else {
        const userErrorOnlyAbsent = users.find(userErr => userErr?.username === userAbsent?.username);
        userErrors.push({ timeErrors: [], username: userErrorOnlyAbsent?.username, enroll: userErrorOnlyAbsent?.enroll, fullname: userErrorOnlyAbsent?.fullname, email: userErrorOnlyAbsent?.email, manager: userErrorOnlyAbsent?.manager, absent: [userAbsent] });
      }
    }

    for (const v of userErrors) {
      const listErrorOfUser = v?.timeErrors;
      const absentOfUsers = v?.absent;
      const absentUsers: { time: Date, error: string }[] = [];
      const listNotKeeping = [];
      const user = users.find(user => user?.enroll === v?.enroll);
      const leaveRequestOfUsers = requests.filter(leave => leave?.userId === user?.id && getMonth(new Date(leave?.startAt)) + 1 === month && getYear(new Date(leave?.startAt)) === year);
      // list late and soom after 10am and before 15h30
      const lateAndSoons = listErrorOfUser.filter(te => getHours(new Date(te?.time)) < AFTER_TEN_AM
        || (getHours(new Date(te?.time)) === BEFORE_FIFTEEN_THIRDTY_PM && getMinutes(new Date(te?.time)) > 30)
        || (getHours(new Date(te?.time)) > BEFORE_FIFTEEN_THIRDTY_PM)
      );
      // list late after 10am 
      const errAfter10Ams = listErrorOfUser.filter(e => ((getHours(new Date(e?.time)) === AFTER_TEN_AM && getMinutes(new Date(e?.time)) > 0) || (getHours(new Date(e?.time)) > AFTER_TEN_AM && getHours(new Date(e?.time)) <= LUNCH_BREAK))
        && e?.type === TimekeepingError.LATE
      );
      // check leave of user if yes delete error
      leaveRequestOfUsers && leaveRequestOfUsers.length > 0 && leaveRequestOfUsers.map((leave) => {
        errAfter10Ams && errAfter10Ams.length > 0 && errAfter10Ams.map(({ time }, index) => {
          if (this.__isInsideLeaveRequest(leave, time, RequestPartialTypes.MORNING)) {
            errAfter10Ams.splice(index, 1);
          }
        });
      });
      // list soon before 15h30
      const errBefore15h30pPms = listErrorOfUser.filter(e => ((getHours(new Date(e?.time)) === BEFORE_FIFTEEN_THIRDTY_PM && getMinutes(new Date(e?.time)) < 30) || (getHours(new Date(e?.time)) < BEFORE_FIFTEEN_THIRDTY_PM && getHours(new Date(e?.time)) >= LUNCH_BREAK))
        && e?.type === TimekeepingError.SOON
      );
      // check leave of user if yes delete error
      leaveRequestOfUsers && leaveRequestOfUsers.length > 0 && leaveRequestOfUsers.map((leave) => {
        errBefore15h30pPms && errBefore15h30pPms.length > 0 && errBefore15h30pPms.map(({ time }, index) => {
          if (this.__isInsideLeaveRequest(leave, time, RequestPartialTypes.AFTERNOON)) {
            errBefore15h30pPms.splice(index, 1);
          }
        });
      });

      absentOfUsers && absentOfUsers.length > 0 && absentOfUsers.map((absentOfUser, index) => {
        if (absentOfUser?.type === TimekeepingError.NOT_CHECK_IN) {
          absentUsers.push({ time: absentOfUser?.outAt, error: TimekeepingError.NOT_CHECK_IN })
        }
        if (absentOfUser?.type === TimekeepingError.NOT_CHECK_OUT) {
          absentUsers.push({ time: absentOfUser?.inAt, error: TimekeepingError.NOT_CHECK_OUT })
        }
        if (absentOfUser?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST) {
          absentUsers.push({ time: absentOfUser?.time, error: TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST })
          listNotKeeping.push(format(new Date(absentOfUser?.time), 'dd-MM-yyyy'))
        }
        if (absentOfUser?.type === TimekeepingError.ABSENT_MORNING_AND_NOT_HAVE_LEAVE) {
          absentUsers.push({ time: absentOfUser?.inAt, error: TimekeepingError.ABSENT_MORNING_AND_NOT_HAVE_LEAVE })
        }
        if (absentOfUser?.type === TimekeepingError.ABSENT_AFTERNOON_AND_NOT_HAVE_LEAVE) {
          absentUsers.push({ time: absentOfUser?.outAt, error: TimekeepingError.ABSENT_AFTERNOON_AND_NOT_HAVE_LEAVE })
        }
        if (absentOfUser?.type === TimekeepingError.ABSENT_MORNING_AND_NOT_HAVE_LEAVE && errAfter10Ams.every(value => !isSameDay(value?.time, new Date(absentOfUser?.inAt)))) {
          errAfter10Ams.push({ time: absentOfUser?.inAt, type: TimekeepingError.LATE })
        }
        if (absentOfUser?.type === TimekeepingError.ABSENT_AFTERNOON_AND_NOT_HAVE_LEAVE && errBefore15h30pPms.every(value => !isSameDay(value?.time, new Date(absentOfUser?.outAt)))) {
          errBefore15h30pPms.push({ time: absentOfUser?.outAt, type: TimekeepingError.SOON })
        }
      });

      data.push({
        month: startDate.getMonth() + 1,
        year: startDate.getFullYear(),
        username: v?.username,
        fullname: v?.fullname,
        email: v?.email,
        lateAndSoon: lateAndSoons.length,
        after10Am: errAfter10Ams.length,
        before15h30: errBefore15h30pPms.length,
        absent: absentUsers.length,
        listNotKeeping: listNotKeeping,
        currentDate: format(currentDate, 'dd-MM-yyyy'),
      });
    }
    return data;
  }

  async getUserAllocationByUser(param: any,) {

    const dataMonth: string = param?.month;
    const currentDate = new Date();
    let [year, month] = dataMonth ? dataMonth.split('-') : [];
    month = month ? month : (currentDate.getMonth() + 1).toString();
    year = year ? year : (currentDate.getFullYear()).toString();
    currentDate.setFullYear(parseInt(year));
    currentDate.setMonth(parseInt(month) - 1);
    const monthString = parseInt(month) > 10 ? parseInt(month) : `0${parseInt(month)}`;
    const startDate = `${year}-${monthString}-01 00:00:01`;
    const endDay = endOfMonth(currentDate).getDate();
    const endDate = `${year}-${monthString}-${endDay} 23:59:59`;
    const listUser = await this.userRepository.find({ where: { isActive: true } });
    const limit = param?.take && !isNaN(param?.take) ? parseInt(param?.take) : DEFAULT_LIMIT;
    const offset = param?.page && !isNaN(param?.page) ? parseInt(param?.page) : DEFAULT_OFFSET;

    let filterAllocation = '';
    let filterUsername = '';
    let listUserName = [];
    let userNameParameter: string[] = [];
    let filterProject = '';
    let projectParameter: string[] = [];
    let data = [];
    let filterDepartment = '';

    if (param && param?.username && param.username.trim()) {
      listUserName = (param.username.trim()).split(',');
      filterUsername = ' WHERE (';
      for (let userName of listUserName) {
        if (userName.length > 0) {
          const item = `%${userName.trim()}%`;
          userNameParameter.push(item);
          filterUsername = (filterUsername.length <= 8) ? filterUsername + `username = ? ` : filterUsername + ` || username = ? `;
        }
      }
      filterUsername = filterUsername + ') ';
    }

    if (param && param?.department && param?.department.trim()) {
      filterDepartment = ` AND ( u.department_id = '${param?.department}')`;
    }
    if (param && param?.project && param?.project.trim()) {
      filterDepartment = ` AND ( p.title LIKE '%${param?.project}%')`;
    }

    if (param && param?.status && param.status === AllocationStatus.UNALLOCATION) {
      filterAllocation = await this.__filterUnAllocation({ listUser, month, year });
    }

    const queryText = `
      SELECT 
        username, JSON_ARRAYAGG(data) as data
      FROM
        (SELECT u.username,u.department_id, u.id,
          p.title as project,
          JSON_OBJECT(
            'project', p.title,'projectId',p.id, 'allocate', JSON_ARRAYAGG(JSON_OBJECT('effort', a.effort, 'startAt', a.start_at, 'endAt', a.end_at)) 
          ) as data
        FROM allocations a
        INNER JOIN projects p ON a.project_id = p.id
        INNER JOIN users u ON a.user_id = u.id
        WHERE (u.is_active = 1) AND
          ((a.start_at >= ? AND a.start_at <= ? ) OR
          (a.end_at >= ? AND a.end_at <= ? ) OR
          (a.start_at < ? AND a.end_at > ?))
          ${filterDepartment}
          ${filterProject}
          ${filterAllocation}  
        GROUP BY u.username, project, u.department_id
        ORDER BY u.username, a.start_at
        ) tbl
        ${filterUsername}
      GROUP BY username `;

    const username = param?.username;
    let parameter = [startDate, endDate, startDate, endDate, startDate, endDate, username];
    let params = { param, projectParameter, queryText, parameter, month, year, listUser, listUserName, userNameParameter };
    let dataUnAllocations = [];
    if (param && param?.status && param.status === AllocationStatus.UNALLOCATION) {
      dataUnAllocations = await this.__getUserUnAllocation(params);
    } else {
      dataUnAllocations = await this.allocationRepository.query(queryText, parameter);
    }

    const user = await this.userRepository.findOne({ where: { username: param?.username } });
    const otRequests = await this.requestRepository.find({
      where: {
        userId: user?.id,
        startAt: MoreThanOrEqual(startOfMonth(currentDate)),
        endAt: LessThanOrEqual(endOfMonth(currentDate)),
        type: RequestTypes.OT,
        status: RequestStatuses.APPROVED,
      },
    });
    const leaveRequests = await this.requestRepository.find({
      where: {
        userId: user?.id,
        startAt: MoreThanOrEqual(startOfMonth(currentDate)),
        endAt: LessThanOrEqual(endOfMonth(currentDate)),
        type: RequestTypes.LEAVE,
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });

    const start = (offset - 1) * limit;
    const end = limit * offset < dataUnAllocations.length ? limit * offset : dataUnAllocations.length;
    const res = dataUnAllocations.slice(start, end)
    return {
      otRequests,
      leaveRequests,
      data: res,
      page: offset,
      month: parseInt(month),
      year: parseInt(year),
      count: data.length,
      total: dataUnAllocations.length,
    };
  }
  async fixTimeAllocation(){
    const allocations = await this.allocationRepository.find();
    const fixAllocation = allocations?.map(allocation=>{
      let {startAt,endAt} = allocation;
      startAt = startOfDay(startAt);
      endAt = endOfDay(endAt);
      return{...allocation,startAt,endAt};
    })
    await this.allocationRepository.save(fixAllocation);
    return "success";
  }
}
