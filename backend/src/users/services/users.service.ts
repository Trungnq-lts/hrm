import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { Injectable } from '@nestjs/common';
import { LessThanOrEqual, MoreThanOrEqual, Repository, Like, In, LessThan, Between, MoreThan } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { CBadRequestException, CNotFoundRequestException } from '@Common/exception';
import { ErrorMessages } from '@Constant/error';
import { UserProjectStatus, listProjectDailyDepartment, projectDaily } from '@Constant/project';
import { UserEntity } from '@/entities/user.entity';
import { RoleEntity } from '@/entities/role.entity';
import { ProfileRes } from '../res/profile.res';
import { BanUserDto } from '../dto/ban-user.dto';
import { SessionUserService } from '@/auth/services/session-user.service';
import { UpdateMePasswordDto } from '../dto/update-password.dto';
import {
  USER_SALT_PASSWORD,
  UserRoles,
  UserContract,
  UserGender,
  UserLevel,
  UserPosition,
  UserDepartment,
  UserLevels,
  Teams,
  ChiefLotus,
  IgnoreAccount,
  UserHistoryTypes,
  MORE_THAN_HALF_WORK,
  TypeReserveOffDay,
  UserMaritalStatus,
  UserInfoProperties,
  IgnoreDepartment,
} from '@Constant/user';
import { RequestService } from '@/requests/services/requests.service';
import { UserIdentity } from '@Decorator/auth.decorator';
import { RequestEntity } from '@/entities/request.entity';
import { meRequest } from '../res/meRequest';
import { meProjects } from '../res/meProject';
import { add, addDays, differenceInBusinessDays, differenceInDays, endOfDay, endOfMonth, endOfYear, format, getDate, getHours, getMinutes, getMonth, getYear, isBefore, startOfDay, startOfMonth, startOfYear, sub } from 'date-fns';
import { UserDaysRes, UserOffDaysRes, UserReportRes } from '../res/';
import { ProjectService } from '@/projects/services/projects.service';
import { RequestStatuses, RequestTypes } from '@Constant/request';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';
import { CreateUserDto } from '../dto/create_user.dto';
import { DepartmentEntity } from '@/entities/department.entity';
import { ContractService } from '@/contract/services/contracts.service';
import { userPm } from '../res/userPm';
import { ReasonService } from '@/reasons/services/reasons.service';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { CreateContractHistory } from '@/type-employee/dto/create-contract-history';
import { StatusContract } from '@Constant/type-employee';
import { Workbook, Worksheet } from 'exceljs';
import { Response } from 'express';
import { CompanyEntity } from '@/entities/company.entity';
import { ErrorEntity } from '@/entities/error.entity';
import { isValidDate, isValidJson, toCamelCase } from '@Common/util/'
import { UserHistoryEntity } from '@/entities/user-history.entity';
import { AllocationEntity } from '@/entities/allocation.entity';
import { UnAllocationEntity } from '@/entities/unallocation.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { CompanyCode } from '@Constant/company';
import { ReasonLeaveCodes, ReasonOTCodes } from '@Constant/reason';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { DefaultLunchTime, END_HOURS_AT_AFTERNOON_WORK, END_HOURS_AT_MORNING_WORK, END_MINUTES_AT_AFTERNOON_WORK, START_HOURS_AT_AFTERNOON_WORK, START_HOURS_AT_MORNING_WORK, START_MINUTES_AT_MORNING_WORK, TimekeepingError } from '@Constant/timekeeping-error';
import { BackupOffDayDto, ReserveOffDayDto, UpdateUserDto } from '../dto/update-user.dto';
import { ContractEntity } from '@/entities/contract.entity';
import { ContractCode } from '@Constant/contract';
import { RoleInProject } from '@Constant/project';
import { BackupOffDayEntity } from '@/entities/backup-off-day.entity';
import { EmailTypes } from '@Constant/email';
import { EmailService } from '@/email/services/email.services';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { checkUserRole } from '@Util/checkrole';
import { RolePerms } from '@Constant/role';
import { UserWorkingHourEntity } from '@/entities/user-working-hour.entity';
import { UserInformation } from '../dto/userInfomation';
import { isWeekend } from '@Common/util/';
import { isAfter } from 'date-fns';
import { TeamEntity } from '@/entities/team.entity';

export interface UserIdAndName {
  id?: string;
  username?: string;
  roleId?: number;
  email?: string;
}

const listPosition = [
  {
    department: "TEST",
    position: "Nhân viên kiểm thử phần mềm",
  },
  {
    department: "DEV",
    position: "Nhân viên phát triển phần mềm",
  },
  {
    department: "ANNO",
    position: "Nhân viên xử lý dữ liệu",
  },
  {
    department: "HR",
    position: "Nhân viên tuyển dụng",
  },
  {
    department: "SALES",
    position: "Nhân viên kinh doanh",
  },
  {
    department: "SALE",
    position: "Nhân viên kinh doanh",
  },
  {
    department: "MARKETING",
    position: "Nhân viên marketing",
  },
  {
    department: "LA",
    position: "Nhân viên trợ giảng",
  },
  {
    department: "F&A",
    position: "Nhân viên hành chính (IT)",
  },
]
@Injectable()
export class UserService extends TypeOrmCrudService<UserEntity> {
  constructor(
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    private contractService: ContractService,
    private emailService: EmailService,
    @InjectRepository(RoleEntity)
    private roleRepository: Repository<RoleEntity>,
    @InjectRepository(DepartmentEntity)
    private departmentRepository: Repository<DepartmentEntity>,
    @InjectRepository(TeamEntity)
    private teamRepository: Repository<TeamEntity>,
    @InjectRepository(AllocationEntity)
    private allocationRepository: Repository<AllocationEntity>,
    @InjectRepository(UnAllocationEntity)
    private unAllocationRepository: Repository<UnAllocationEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
    @InjectRepository(RequestEntity)
    private requestRepository: Repository<RequestEntity>,
    @InjectRepository(BackupOffDayEntity)
    private backupOffDayRepository: Repository<BackupOffDayEntity>,
    @InjectRepository(TimeKeepingEntity)
    private timekeepingRepository: Repository<TimeKeepingEntity>,
    @InjectRepository(UserWorkingHourEntity)
    private userWorkingHourRepository: Repository<UserWorkingHourEntity>,
    @InjectRepository(UserProjectEntity)
    private userProjectRepository: Repository<UserProjectEntity>,
    private sessionService: SessionUserService,
    private requestService: RequestService,
    private projectService: ProjectService,
    private configService: ConfigService,
    private reasonService: ReasonService,
    @InjectRepository(ContractHistoryEntity)
    private contractHistoryService: Repository<ContractHistoryEntity>,
    @InjectRepository(CompanyEntity)
    private companyRepository: Repository<CompanyEntity>,
    @InjectRepository(ErrorEntity)
    private errorRepository: Repository<ErrorEntity>,
    @InjectRepository(UserHistoryEntity)
    private userHistoryRepository: Repository<UserHistoryEntity>,
    @InjectRepository(ContractHistoryEntity)
    private contractHistoryRepository: Repository<ContractHistoryEntity>,
    @InjectRepository(ConfigHolidayEntity)
    private ConfigHolidayRepository: Repository<ConfigHolidayEntity>,
  ) {
    super(userRepository);
  }

  async autoUpdateContractHistory() {
    const users = await this.userRepository.find({ where: { isActive: false } })
    const contractHistories = await this.contractHistoryRepository.find({ where: { isActive: true } })
    let promises = [];
    users.filter(v => v?.banAt).map(user => {
      const contractUsers = contractHistories.filter(v => v?.userId === user?.id)
      const banAt = new Date(user.banAt)
      if (contractUsers && contractUsers.length > 0) {
        contractUsers.sort((c1, c2) => c2?.startAt.getTime() - c1?.startAt.getTime());
        const contractUpdate = contractUsers[0];
        let endAt = banAt;
        if (contractUpdate?.startAt.getTime() > banAt.getTime()) {
          endAt = contractUpdate.startAt;
        } else if (contractUpdate?.endAt && contractUpdate.endAt.getTime() < banAt.getTime()) {
          endAt = contractUpdate.endAt;
        }
        promises.push(this.contractHistoryRepository.update(contractUpdate?.id, { endAt }))
      }
    })
    const totalBatch = Math.ceil(promises.length / 100)
    for (let i = 0; i < totalBatch; i++) {
      const batch = promises.splice(0, 100)
      await Promise.all(batch)
    }
  }

  async autoFixOffDays() {
    const currentDate = new Date();
    const users = await this.userRepository.find({ where: { isActive: true } });
    const contracts = await this.contractHistoryRepository.find({ where: { isActive: true } });
    const requests = await this.requestService.find({ where: { status: RequestStatuses.APPROVED, type: RequestTypes.LEAVE }, relations: ['reason'] });
    const annualLeaves = requests.filter(r => r?.reason?.code === ReasonLeaveCodes.ANNUAL_LEAVE);
    const promises = users.map(user => {
      let totalLeaveDays = 0;
      let totalCurrentOffDays = 0;
      const userAnnualLeaves = annualLeaves.filter(r => r?.userId === user?.id);
      const userContracts = contracts.filter(c => c?.username === user?.username);
      if (userAnnualLeaves && userAnnualLeaves.length > 0) {
        for (const userAnnualLeave of userAnnualLeaves) {
          totalLeaveDays += userAnnualLeave?.days;
        }
      }
      if (userContracts && userContracts.length > 0) {
        const isOfficialStaff = userContracts.find(v => v?.status === StatusContract.OFFICIAL_STAFF);
        for (let i = 0; i <= currentDate.getMonth(); i++) {
          const isPlusOffDay = this._isPlusOffDay(userContracts, i);
          totalCurrentOffDays = (isPlusOffDay && isOfficialStaff) ? totalCurrentOffDays + 1 : totalCurrentOffDays;
        }
      }
      const offDays = totalCurrentOffDays - totalLeaveDays;
      return this.userRepository.save({ id: user?.id, offDays });
    })
    const totalBatch = Math.ceil(promises.length / 100)
    for (let i = 0; i < totalBatch; i++) {
      const batch = promises.splice(0, 100)
      await Promise.all(batch)
    }
  }

  _isPlusOffDay(userContracts: ContractHistoryEntity[], month: number) {
    let rs = false;
    const date = new Date(); date.setMonth(month); date.setDate(15); date.setHours(22);
    for (const contract of userContracts) {
      if ((contract?.startAt.getTime() <= date.getTime() && !contract?.endAt) ||
        (contract?.startAt.getTime() <= date.getTime() && contract?.endAt.getTime() >= date.getTime())) {
        rs = true;
      }

    }
    return rs;
  }

  async autoUpdateOffOtDay() {
    const users = await this.userRepository.find({ where: { isActive: true } });
    const requests = await this.requestService.find({ where: { status: RequestStatuses.APPROVED }, relations: ['reason'] });
    const promises = users.map(user => {
      const userOTRequests = requests.filter(r => r?.userId === user?.id
        && r?.type === RequestTypes.OT
        && r?.reason?.code
        && [ReasonOTCodes.OT1.toString(), ReasonOTCodes.OT2.toString(), ReasonOTCodes.OT3.toString()].includes(r?.reason?.code))
      const userLeaveOT = requests.filter(r =>
        r?.userId === user?.id
        && r?.type === RequestTypes.LEAVE
        && r?.reason?.code
        && r?.reason?.code === ReasonLeaveCodes.COMPENSATIVE_LEAVE)

      let totalOTHours = 0;
      let totalLeaveOTDays = 0;
      for (const request of userOTRequests) {
        totalOTHours += request?.hours;
      }
      for (const leave of userLeaveOT) {
        totalLeaveOTDays += leave?.days;
      }
      const offOTDays = (totalOTHours / 8) - totalLeaveOTDays;
      user.offOtDays = offOTDays ? offOTDays : 0;
      return this.userRepository.update(user.id, user);

    })
    const totalBatch = Math.ceil(promises.length / 100)
    for (let i = 0; i < totalBatch; i++) {
      const batch = promises.splice(0, 100)
      await Promise.all(batch)
    }
  }

  async autoDestroyAnnoData() {
    try {
      const departments = await this.departmentRepository.find({ code: UserDepartment.ANNO })
      const users = await this.userRepository.find({
        select: ['id'],
        where: { departmentId: In(departments.map(v => v?.id)) }
      });
      const userIds = users.map(v => v?.id)
      await this.repo.softDelete({ id: In(userIds) });
      await this.allocationRepository.softDelete({ userId: In(userIds) })
      await this.unAllocationRepository.softDelete({ userId: In(userIds) })
      await this.userProjectRepository.softDelete({ userId: In(userIds) })

      const projects = await this.projectRepository.find({
        where: [{ code: Like("%_ANNO_%") }]
      })
      await this.projectRepository.softDelete({ id: In(projects.map(v => v?.id)) });
    } catch (err) {
      console.log('autoDestroyAnnoData => err', err)
    }
  }

  async autoReFullName() {
    const users = await this.userRepository.find({ select: ['fullname', 'id'] });
    const promises = users.filter(user => user?.fullname && user?.fullname.length > 0).map(user => {
      user.fullname = toCamelCase(user?.fullname.trim())
      return this.userRepository.update(user.id, user)
    })

    const totalBatch = Math.ceil(promises.length / 100)
    for (let i = 0; i < totalBatch; i++) {
      const batch = promises.splice(0, 100)
      await Promise.all(batch)
    }
  }

  async autoUpdateDepartment() {
    const users = await this.userRepository.find({ select: ['fullname', 'id', 'departmentId'] });
    const departments = await this.departmentRepository.find({ select: ["id", "companyId", "code"] });
    const companies = await this.companyRepository.find({ select: ["id", "code"] });
    const departmentCOMMON = departments.find(v => v?.code === UserDepartment.COMMON && v?.companyId === companies.find(v => v?.code === CompanyCode.LTS)?.id)?.id;
    const promises = users.filter(user => !user?.departmentId).map(user => {
      user.departmentId = departmentCOMMON;
      return this.userRepository.update(user.id, user);
    })
    const totalBatch = Math.ceil(promises.length / 100)
    for (let i = 0; i < totalBatch; i++) {
      const batch = promises.splice(0, 100)
      await Promise.all(batch)
    }
  }

  async autoUpdatePosition() {
    const users = await this.userRepository.find({ select: ['fullname', 'id', 'departmentId', 'position'] });
    const departments = await this.departmentRepository.find({ select: ["id", "companyId", "code"] });
    const companies = await this.companyRepository.find({ select: ["id", "code"] });
    const departmentCOMMON = departments.find(v => v?.code === UserDepartment.COMMON && v?.companyId === companies.find(v => v?.code === CompanyCode.LTS)?.id)?.id;
    const promises = users.filter(user => !user?.position).map(user => {
      const departmentName = departments.find(v => v?.id === user.departmentId)?.code?.toUpperCase();
      user.position = listPosition.find(v => v?.department === departmentName)?.position;
      if (user?.position) return this.userRepository.update(user.id, user);
    })
    const totalBatch = Math.ceil(promises.length / 100)
    for (let i = 0; i < totalBatch; i++) {
      const batch = promises.splice(0, 100)
      await Promise.all(batch)
    }
  }

  async autoUpdateOffDay() {
    const fs = require('fs')
    const users = await this.userRepository.find({ select: ['username', 'id'] });
    try {
      const data = fs.readFileSync('src/users/data/dataOffDay.json');
      const databases = JSON.parse(data);
      const promises = databases.map(db => {
        let id = users.find(user => user?.username === db?.username)?.id;
        let user = { offDays: db?.offDays };
        if (id) return this.userRepository.update(id, user);
      });
      const totalBatch = Math.ceil(promises.length / 100)
      for (let i = 0; i < totalBatch; i++) {
        const batch = promises.splice(0, 100)
        await Promise.all(batch)
      }
    } catch (err) {
      console.log(`Error reading file from disk: ${err}`);
    }
  }

  async autoUpdateUserId() {
    const users = await this.userRepository.find({ select: ['username', 'id'] });
    const contractHistories = await this.contractHistoryService.find();
    const promises = contractHistories.map(contract => {
      const isUserId = users.find(user => user?.username === contract?.username)?.id;
      if (isUserId) contract.userId = isUserId;
      return this.contractHistoryService.update(contract?.id, contract);
    })
    const totalBatch = Math.ceil(promises.length / 100)
    for (let i = 0; i < totalBatch; i++) {
      const ccus = promises.splice(0, 100)
      await Promise.all(ccus)
    }
  }

  async fetchProfile(sub: string): Promise<ProfileRes> {
    const user = await this.repo.findOne({ where: { id: sub } });
    if (!user) {
      throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_FOUND_USER);
    }
    const role = await this.roleRepository.findOne({
      where: { slug: user.role },
    });
    const { id, username, email } = user;
    return {
      id, username, email,
      avatar: '',
      permissions: role?.permissions || [],
    };
  }

  __isSpecialDepartment(dept: string) {
    return (dept?.trim().toLocaleLowerCase() === UserDepartment.HR.trim().toLocaleLowerCase()
      || dept?.trim().toLocaleLowerCase() === UserDepartment.FA.trim().toLocaleLowerCase()
    )
  }

  __isSpecialTeam(team: string) {
    return (team?.trim().toLocaleLowerCase() === Teams.HR.trim().toLocaleLowerCase()
      || team?.trim().toLocaleLowerCase() === Teams.FINANCE.trim().toLocaleLowerCase()
      || team?.trim().toLocaleLowerCase() === Teams.ADMIN.trim().toLocaleLowerCase()
    )
  }

  async __initializationPositionNormal(departments, payload) {
    if (payload?.departmentId && payload?.team) {
      let position = '';
      const team = await this.teamRepository.findOne({ where: { departmentId: payload?.departmentId } })
      if (this.__isSpecialDepartment(departments[0]?.code) && this.__isSpecialTeam(payload?.team)) {
        position = `${payload?.level ?? ''} ${team?.title.split('|')[0].trim() ?? ''}`;
      } else {
        position = `${payload?.level ?? ''} ${team?.title ?? ''}`;
      }
      return position;
    }
  }

  async __initializationPositionSpecial(departments, payload) {
    if (payload?.departmentId && payload?.team) {
      let position = '';
      const team = await this.teamRepository.findOne({ where: { departmentId: payload?.departmentId } })
      if ((this.__isSpecialDepartment(departments[0]?.code) && this.__isSpecialTeam(payload?.team))
        || (payload?.team?.trim().toLocaleLowerCase() === Teams.HR.trim().toLocaleLowerCase() && payload?.level?.trim().toLocaleLowerCase() === UserLevels.EXPERT.trim().toLocaleLowerCase())
      ) {
        position = `${payload?.level ?? ''} ${team?.title.split('|')[1].trim() ?? ''}`;
      } else {
        position = `${payload?.level ?? ''} ${team?.title.split('|')[0].trim() ?? ''}`;
      }
      return position;
    }
  }

  __autoCreateForeTypeContractWithEntryAndStartWorkDate(user: UserEntity, entryDate: Date, startWorkDate: Date, contracts: ContractEntity[]) {
    const contractHistory: ContractHistoryEntity[] = [];

    const startContractProbationary = new Date(entryDate);
    startContractProbationary.setHours(0);
    startContractProbationary.setMinutes(0);
    startContractProbationary.setSeconds(0);
    let endContractProbationary = new Date(startWorkDate);
    endContractProbationary = new Date((new Date(endContractProbationary).getTime() - (1000 * 60 * 60 * 24)));
    endContractProbationary.setHours(23);
    endContractProbationary.setMinutes(59);
    endContractProbationary.setSeconds(59);

    const startContractOfficialOneYear = new Date(startWorkDate);
    startContractOfficialOneYear.setHours(0);
    startContractOfficialOneYear.setMinutes(0);
    startContractOfficialOneYear.setSeconds(0);
    let endContractOfficialOneYear = new Date(startWorkDate);
    endContractOfficialOneYear = new Date((new Date(endContractOfficialOneYear).getTime() - (1000 * 60 * 60 * 24)));
    endContractOfficialOneYear.setFullYear(endContractOfficialOneYear.getFullYear() + 1);
    endContractOfficialOneYear.setHours(23);
    endContractOfficialOneYear.setMinutes(59);
    endContractOfficialOneYear.setSeconds(59);

    let startContractOfficialTwoYear = endContractOfficialOneYear;
    startContractOfficialTwoYear = new Date((new Date(startContractOfficialTwoYear).getTime() + (1000 * 60 * 60 * 24)));
    startContractOfficialTwoYear.setHours(0);
    startContractOfficialTwoYear.setMinutes(0);
    startContractOfficialTwoYear.setSeconds(0);
    let temp = startContractOfficialTwoYear;
    let endContractOfficialTwoYear = temp;
    endContractOfficialTwoYear = new Date((new Date(endContractOfficialTwoYear).getTime() - (1000 * 60 * 60 * 24)));
    endContractOfficialTwoYear.setFullYear(endContractOfficialTwoYear.getFullYear() + 2);
    endContractOfficialTwoYear.setHours(23);
    endContractOfficialTwoYear.setMinutes(59);
    endContractOfficialTwoYear.setSeconds(59);

    let startContractOfficialUndefineDate = endContractOfficialTwoYear;
    startContractOfficialUndefineDate = new Date((new Date(startContractOfficialUndefineDate).getTime() + (1000 * 60 * 60 * 24)));
    startContractOfficialUndefineDate.setHours(0);
    startContractOfficialUndefineDate.setMinutes(0);
    startContractOfficialUndefineDate.setSeconds(0);
    const endContractOfficialUndefineDate = null;
    if (user.level === "CTV") {
      let endAt = sub(new Date(startWorkDate), { days: 1 })
      endAt.setHours(23);
      endAt.setMinutes(59);
      endAt.setSeconds(59);
      const contractCTV: ContractHistoryEntity = {
        userId: user?.id,
        username: user?.username,
        contractId: contracts.find(v => v?.code === ContractCode.CTV)?.id,
        status: StatusContract.COLLABORATORS,
        isActive: false,
        isPlusOffDay: false,
        startAt: startContractProbationary,
        endAt,
        departmentId: user?.departmentId
      }
      contractHistory.push(contractCTV);
    }
    else {
      const contractProbationary: ContractHistoryEntity = {
        userId: user?.id,
        username: user?.username,
        status: StatusContract.PROBATIONARY_STAFF,
        contractId: contracts.find(v => v?.code === ContractCode.HDTV)?.id,
        isActive: false,
        isPlusOffDay: false,
        startAt: startContractProbationary,
        endAt: endContractProbationary,
        departmentId: user?.departmentId
      }
      contractHistory.push(contractProbationary);

      const contractOfficialOneYear: ContractHistoryEntity = {
        userId: user?.id,
        username: user?.username,
        status: StatusContract.OFFICIAL_STAFF,
        contractId: contracts.find(v => v?.code === ContractCode.HDCT_1_NAM)?.id,
        isActive: false,
        isPlusOffDay: false,
        startAt: startContractOfficialOneYear,
        endAt: endContractOfficialOneYear,
        departmentId: user?.departmentId
      }
      contractHistory.push(contractOfficialOneYear);

      const contractOfficialTwoYear: ContractHistoryEntity = {
        userId: user?.id,
        username: user?.username,
        status: StatusContract.OFFICIAL_STAFF,
        contractId: contracts.find(v => v?.code === ContractCode.HDCT_2_NAM)?.id,
        isActive: false,
        isPlusOffDay: false,
        startAt: startContractOfficialTwoYear,
        endAt: endContractOfficialTwoYear,
        departmentId: user?.departmentId
      }
      contractHistory.push(contractOfficialTwoYear);

      const contractOfficialUndefineDate: ContractHistoryEntity = {
        userId: user?.id,
        username: user?.username,
        status: StatusContract.OFFICIAL_STAFF,
        contractId: contracts.find(v => v?.code === ContractCode.HDKXDTH)?.id,
        isActive: false,
        isPlusOffDay: false,
        startAt: startContractOfficialUndefineDate,
        endAt: endContractOfficialUndefineDate,
        departmentId: user?.departmentId
      }
      contractHistory.push(contractOfficialUndefineDate);
    }

    return contractHistory;
  }

  async autoAddUserToDailyProject(user: UserEntity, departments: DepartmentEntity[]) {
    const userProjects = await this.userProjectRepository.find();
    const projects = await this.projectRepository.find();
    const department = departments.find(d => d?.id === user?.departmentId);
    let nameProject = listProjectDailyDepartment.find(v => v?.department === department?.code && (!v?.team || v?.team === user?.team))?.project;
    const dailyProject = projects.find(p => p?.code.toLocaleLowerCase() === nameProject?.toLocaleLowerCase());
    const dailyLeave = projects.find(p => p?.code === projectDaily.DailyLeave);
    const memberInDailyProject = userProjects.filter(up => dailyProject && up?.projectId === dailyProject?.id);
    const isExistInProject = memberInDailyProject.find(value => value?.userId === user?.id);
    if (dailyProject && !isExistInProject) {
      const success = await this.userProjectRepository.save({ userId: user?.id, projectId: dailyProject?.id, roleInProject: RoleInProject.MEMBER });
      await this.userProjectRepository.save({ userId: user?.id, projectId: dailyLeave?.id, roleInProject: RoleInProject.MEMBER })
      if (success) {
        const startAt = startOfMonth(new Date());
        const endAt = endOfMonth(new Date());
        await this.allocationRepository.save({ userId: user?.id, projectId: dailyProject?.id, startAt, endAt, billable: false, effort: 0 });
      }
    }
  }

  async create(user: UserIdentity, payload: CreateUserDto) {
    const users = await this.repo.find({ withDeleted: true });
    const departments = await this.departmentRepository.find({ where: { id: payload?.departmentId } });
    const contracts = await this.contractService.find();

    if (payload?.role?.id === UserRoles.ADMIN && Number(user?.role) !== UserRoles.ADMIN) {
      throw new CBadRequestException(ErrorMessages.CANT_NOT_CREATE_USER_ROLE_ADMIN_WITH_USER_ROLE_NOT_ADMIN);
    }
    if (users?.find(u => u?.username.trim().toLocaleLowerCase() === payload?.username.trim().toLocaleLowerCase())) throw new CBadRequestException(ErrorMessages.CANT_NOT_CREATE_USER_WITH_USERNAME_DUPLICATE);
    if (users?.find(u => u?.email.trim().toLocaleLowerCase() === payload?.email.trim().toLocaleLowerCase())) throw new CBadRequestException(ErrorMessages.CANT_NOT_CREATE_USER_WITH_EMAIL_DUPLICATE);
    if (payload?.username && payload?.username !== '') {
      const lowerUsername = payload?.username.split('').map(v => v.toLocaleLowerCase()).join('');
      payload.password = bcrypt.hashSync(`${lowerUsername}@123`, USER_SALT_PASSWORD);
    }

    if (!payload?.position) {
      switch (payload?.level) {
        case UserLevels.STAFF:
        case UserLevels.LEADER:
          payload.position = await this.__initializationPositionNormal(departments, payload);
          break;
        case UserLevels.EXPERT:
        case UserLevels.MANAGER:
          payload.position = await this.__initializationPositionSpecial(departments, payload);
          break;
        case UserLevels.CEO:
          payload.position = ChiefLotus.CEO;
          break;
        default:
          break;
      }
    }

    const userCreateContract = await this.repo.save(payload);
    if (userCreateContract) {
      const data = [{
        to: userCreateContract?.email,
        type: EmailTypes.NEW_USER,
        data: {
          name: userCreateContract?.fullname,
          username: userCreateContract?.username,
          password: `${userCreateContract?.username?.toLocaleLowerCase()}@123`,
        }
      }]
      await this.emailService.sendMail(data);
    }
    await this.saveDataUserHistory(userCreateContract, user, UserHistoryTypes.CREATED);
    if(payload?.entryDate && payload?.startWorkDay){
      await this.contractHistoryRepository.save(this.__autoCreateForeTypeContractWithEntryAndStartWorkDate(userCreateContract, payload?.entryDate, payload?.startWorkDay, contracts));
    }
    await this.autoAddUserToDailyProject(userCreateContract, departments);
    return user;
  }

  async _handleUpdateDepartment(user: UserEntity, newDepartmentId: string) {
    try {
      const currentDate = endOfDay(new Date());
      const contractHistoriesOfUser = await this.contractHistoryRepository.find({ where: [{ userId: user.id, endAt: MoreThan(currentDate) }, { userId: user.id, endAt: null }] });
      for (const contractHistory of contractHistoriesOfUser) {
        const isInPeriod = currentDate.getTime() >= contractHistory.startAt?.getTime();
        if (!isInPeriod) {
          this.contractHistoryRepository.update(contractHistory.id, { ...contractHistory, departmentId: newDepartmentId })
        } else {
          //kết thúc hợp đồng hiện tại
          await this.contractHistoryRepository.update(contractHistory.id, { ...contractHistory, endAt: endOfDay(sub(currentDate, { days: 1 })) })
          //tạo mới hợp đồng cho phòng ban mới
          this.contractHistoryRepository.save({
            userId: contractHistory?.userId,
            username: contractHistory?.username,
            status: contractHistory?.status,
            contractId: contractHistory?.contractId,
            isActive: contractHistory?.isActive,
            isPlusOffDay: contractHistory?.isPlusOffDay,
            startAt: startOfDay(currentDate),
            endAt: contractHistory?.endAt,
            departmentId: newDepartmentId
          });
        }
      }
    }
    catch (err) {
      throw new CBadRequestException(err?.message);
    }


  }

  async checkPmOfProject(id: string) {
    const currentDate = new Date();
    const isPM = await this.userProjectRepository.findOne({ where: { userId: id, roleInProject: RoleInProject.PM, project: { endAt: MoreThanOrEqual(currentDate) } }, relations: ['project'] })
    if (isPM) {
      throw new CBadRequestException(ErrorMessages.CANNOT_UPDATE_ROLE_WHEN_USER_IS_PM_OF_PROJECT);
    }
  }
  async update(user: UserIdentity, payload: UpdateUserDto, id: string) {
    const departments = await this.departmentRepository.find({ where: { id: payload?.departmentId } });
    const userDB = await this.repo.findOne(id);
    if (payload?.role?.id === UserRoles.ADMIN && Number(user?.role) !== UserRoles.ADMIN) {
      throw new CBadRequestException(ErrorMessages.CANT_NOT_CREATE_USER_ROLE_ADMIN_WITH_USER_ROLE_NOT_ADMIN);
    }
    if (!userDB) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_USER);
    }

    if (!payload?.position) {
      switch (payload?.level) {
        case UserLevels.STAFF:
        case UserLevels.EXPERT:
        case UserLevels.LEADER:
        case UserLevels.MANAGER:
          payload.position = await this.__initializationPositionSpecial(departments, payload);
          break;
        case UserLevels.CEO:
          payload.position = ChiefLotus.CEO;
          break;
        default:
          break;
      }
    }

    if (payload?.role?.id === UserRoles.MEMBER && Number(user?.role) !== UserRoles.MEMBER && userDB?.roleId !== UserRoles.MEMBER) {
      await this.checkPmOfProject(id);
    }
    if (payload?.departmentId !== userDB?.departmentId) {
      await this._handleUpdateDepartment(userDB, payload?.departmentId);
    }
    return await this.repo.save({ ...payload, id });
  }

  async updateBan(id: string, payload: BanUserDto, userUpdate: UserIdentity): Promise<void> {
    const user = await this.findOne(id);
    const contractHistories = await this.contractHistoryRepository.find({ where: { isActive: true, userId: id } });
    await this.saveDataUserHistory(user, userUpdate, UserHistoryTypes.BANNED);

    let banAt = null;
    let note = null;
    user.isActive = payload?.isActive;
    if (!payload?.isActive) {
      note = payload?.note || "";
      banAt = new Date(payload?.banAt);
      await this.updateContractAfterBanned(contractHistories, banAt,);
      await this.sessionService.deleteAllToken(user?.id);
      await this._updateStatusOfUserProjectAndAllocation(user?.id,banAt)
    }
    await this.repo.update(id, { isActive: payload?.isActive, banAt , note});
  }

  async updateContractAfterBanned(contractHistories: ContractHistoryEntity[], endAt: Date,) {
    const contractHistoriesUpdate = contractHistories.map(contractHistory => {
      const isInContract = contractHistory.startAt?.getTime() <= endAt?.getTime() && contractHistory.endAt?.getTime() >= endAt?.getTime();
      const isMoreThanEndAt = contractHistory.startAt?.getTime() > endAt?.getTime()
      if (isInContract) {
        contractHistory.endAt = endOfDay(endAt)
      }
      else if (isMoreThanEndAt) {
        contractHistory.isActive = false;
      }
      return contractHistory
    })
    await this.contractHistoryRepository.save(contractHistoriesUpdate);

  }

  async _updateStatusOfUserProjectAndAllocation(userId: string,lastWorkDay:Date) {
    const userProjects = await this.userProjectRepository.find({ userId: userId });
    const endAt = endOfDay(lastWorkDay);
    const updateUserProject = userProjects?.map((userProject) => ({ ...userProject, status: UserProjectStatus.INACTIVE }));
    if (updateUserProject.length) await this.userProjectRepository.save(updateUserProject)

    const allocationsOfUser = await this.allocationRepository.find({ where: { userId: userId, endAt: MoreThan(endAt) } });
    const updateAllocation:AllocationEntity[] = [];
    const deleteAllocation:string[] = [];
    for(const allocation of allocationsOfUser){
      if(allocation?.startAt?.getTime() >= endAt?.getTime()){
        deleteAllocation.push(allocation.id)
      }
      else{
        updateAllocation.push({...allocation,endAt})
      }
    }

    if(deleteAllocation.length) await this.allocationRepository.softDelete(deleteAllocation);
    await this.allocationRepository.save(updateAllocation);
  }

  async getPermissions(id: string): Promise<string[]> {
    const user = await this.repo.findOne({
      relations: ['role'],
      where: { id },
    });

    if (!user) {
      throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_FOUND_USER);
    }
    return user?.role?.permissions || [];
  }

  async updatePassword(id: string, payload: UpdateMePasswordDto, userUpdate: UserIdentity) {
    const user = await this.repo.findOne({ where: { id } });
    await this.saveDataUserHistory(user, userUpdate, UserHistoryTypes.INFORMATION);
    if (!user) {
      throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_FOUND_USER);
    }
    if (!bcrypt.compareSync(payload.oldPassword, user.password)) {
      throw new CBadRequestException(ErrorMessages.WRONG_YOUR_PASSWORD);
    }
    user.password = bcrypt.hashSync(payload.newPassword, USER_SALT_PASSWORD);
    await this.repo.save(user);
  }

  async updateBackupPassword(id: string, payload: UpdateMePasswordDto) {
    const user = await this.repo.findOne({ where: { id } });
    if (!user) {
      throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_FOUND_USER);
    }
    if (!bcrypt.compareSync(payload.oldPassword, user.password)) {
      throw new CBadRequestException(ErrorMessages.WRONG_PASSWORD);
    }
    await this.repo.save(user);
  }

  async fetchRequestByConformerId(user: UserIdentity) {
    const id = user?.sub || null;
    if (!id) throw new CBadRequestException(ErrorMessages.CANT_NOT_FOUND_USER);
    return await this.requestService.fetchRequestByConformerId(user?.sub);
  }

  async fetchRequestByUserId(user: UserIdentity): Promise<meRequest> {
    const id = user?.sub || null;
    if (!id) throw new CBadRequestException(ErrorMessages.USER_ID_IS_INVALID);
    const logon = await this.repo.findOne({ id });
    if (!logon) {
      throw new CBadRequestException(ErrorMessages.CANT_NOT_FOUND_USER);
    }
    const isMember = logon?.roleId === UserRoles.MEMBER;
    return await this.requestService.fetchRequestByUserId(user?.sub, isMember);
  }

  async fetchProjectByUserId(user: UserIdentity): Promise<meProjects> {
    const id = user?.sub || null;
    if (!id) throw new CBadRequestException(ErrorMessages.USER_ID_IS_INVALID);
    const logon = await this.repo.findOne({ id });
    if (!logon) {
      throw new CBadRequestException(ErrorMessages.CANT_NOT_FOUND_USER);
    }
    const isMember = logon?.roleId === UserRoles.MEMBER;
    return await this.projectService.fetchProjectByUserId(user?.sub, isMember);
  }

  async fetchContractHistoryByUserId(user: UserIdentity) {
    const id = user?.sub || null;
    const login = await this.repo.findOne({ id });
    if (!login) {
      throw new CBadRequestException(ErrorMessages.CANT_NOT_FOUND_USER);
    }
    return await this.contractHistoryService.find({ userId: id });
  }

  async resetPassword(id: string, userUpdate: UserIdentity) {
    const user = await this.repo.findOne({ where: { id } });
    await this.saveDataUserHistory(user, userUpdate, UserHistoryTypes.INFORMATION);
    const { username } = user;
    if (!user) {
      throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_FOUND_USER);
    }
    user.password = bcrypt.hashSync(username + '@123', USER_SALT_PASSWORD);
    if (user) {
      const data = [{
        to: user?.email,
        type: EmailTypes.RESET_PASSWORD,
        data: {
          name: user?.fullname,
          password: username + '@123'
        }
      }]
      const success = await this.emailService.sendMail(data);
      if (success) await this.repo.save(user);
    }

  }

  _checkHoliday = (holidays: ConfigHolidayEntity[], day: Date) => {
    let check = false;
    holidays.forEach(holiday => {
      const isHoliday = holiday.startAt.getTime() <= day.getTime() && holiday.endAt.getTime() >= day.getTime();
      if (isHoliday) check = isHoliday;
    })
    return check;
  }

  async _getAllocationInMonth(startDate: Date, endDate: Date) {
    const allocations = await this.allocationRepository.find({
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

  __isSameDay(dateLeft: Date, dateRight: Date) {
    return (getYear(dateLeft) === getYear(dateRight)
      && getMonth(dateLeft) === getMonth(dateRight)
      && getDate(dateLeft) === getDate(dateRight))
  }

  async fetchDaysByUserId(user: UserIdentity, date: string): Promise<UserDaysRes> {
    const INIT_VALUE = 0;
    const now = date ? new Date(date) : new Date();
    const startDate = startOfMonth(now);
    const endDate = endOfMonth(now);
    const rows = [];
    const holidayInMonth = [];
    const numberOfDay = differenceInDays(endDate, startDate) + 1;
    const userNow = await this.repo.findOne({ where: { id: user?.sub }, relations: ['userProjects'] });
    const contractHistory = await this.contractHistoryRepository.find();
    const departments = await this.departmentRepository.find();
    const allocations = await this._getAllocationInMonth(startDate, endDate);
    const holidays = await this.ConfigHolidayRepository.find();
    const department = departments.find((department) => userNow?.departmentId === department?.id)?.code;
    const contractHistoryUser = contractHistory.filter(item => item?.username === userNow?.username);
    const timeKeepings = await this.timekeepingRepository.find({
      where: {
        userId: user.sub,
        inAt: MoreThanOrEqual(startDate),
        outAt: LessThanOrEqual(endDate),
      }
    })
    const _newRow = (account: string, project: string, department: string, type: string, work: number) => ({ account, project, department, type, work });

    for (let i = 1; i <= numberOfDay; i++) {
      const currentDay = new Date(now?.getFullYear(), now?.getMonth(), i, 7, 0, 0);
      const sameDay = holidayInMonth.some(holiday => { return this.__isSameDay(holiday, currentDay) });

      if (this._checkHoliday(holidays, currentDay) && !sameDay) {
        holidayInMonth.push(currentDay);
      }
    }

    /*calculate working days in each project */
    userNow && userNow?.userProjects && userNow?.userProjects.length > 0 && userNow?.userProjects.forEach(userProject => {
      const allocationInProjects = allocations.filter(allocation => allocation?.userId == userProject?.userId && allocation?.projectId == userProject?.projectId);
      let totalActualWorkDay1 = 0, totalActualWorkDay2 = 0, totalActualWorkDay3 = 0;

      allocationInProjects.forEach(allocationInProject => {
        for (let i = 1; i <= numberOfDay; i++) {
          const currentDay = new Date(now?.getFullYear(), now?.getMonth(), i, 7, 0, 0);
          const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
          const isAllocationInDay = currentDay?.getTime() >= new Date(allocationInProject?.startAt)?.getTime() && currentDay?.getTime() <= new Date(allocationInProject?.endAt)?.getTime();
          const isHoliday = this._checkHoliday(holidays, currentDay);

          if (!isSatOrSunday && isAllocationInDay) {
            contractHistoryUser.forEach(v => {
              let endAt = v?.endAt ? v?.endAt?.getTime() : endDate.getTime();
              const inContract = isBefore(currentDay?.getTime(), endAt) && isBefore(v?.startAt?.getTime(), currentDay?.getTime());
              if (v?.status === StatusContract.COLLABORATORS && inContract && !isHoliday) {
                totalActualWorkDay1 += allocationInProject?.effort;
              } else if (v?.status === StatusContract.PROBATIONARY_STAFF && inContract && !isHoliday) {
                totalActualWorkDay2 += allocationInProject?.effort;
              } else if (v?.status === StatusContract.OFFICIAL_STAFF && inContract && !isHoliday) {
                totalActualWorkDay3 += allocationInProject?.effort;
              }
            });
          }
        }
      });

      if (totalActualWorkDay1 > 0 && allocationInProjects.length > 0) {
        rows.push(_newRow(userNow?.username, allocationInProjects[0]?.project?.code, department, 'CON', totalActualWorkDay1,));
      }
      if (totalActualWorkDay2 > 0 && allocationInProjects.length > 0) {
        rows.push(_newRow(userNow?.username, allocationInProjects[0]?.project?.code, department, 'PRO', totalActualWorkDay2,));
      }
      if (totalActualWorkDay3 > 0 && allocationInProjects.length > 0) {
        rows.push(_newRow(userNow?.username, allocationInProjects[0]?.project?.code, department, 'EMP', totalActualWorkDay3));
      }
    });

    const otRequests = await this.requestService.find({
      where: {
        userId: user.sub,
        startAt: MoreThanOrEqual(startOfMonth(now)),
        endAt: LessThanOrEqual(endOfMonth(now)),
        type: RequestTypes.OT,
        status: RequestStatuses.APPROVED,
      },
    });
    const leaveRequests = await this.requestService.find({
      where: {
        userId: user.sub,
        startAt: MoreThanOrEqual(startOfMonth(now)),
        endAt: LessThanOrEqual(endOfMonth(now)),
        type: RequestTypes.LEAVE,
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });
    const leaveUnpaid = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code === ReasonLeaveCodes.WITHOUT_PAY_LEAVE
      || leaveRequest?.reason?.code === ReasonLeaveCodes.SICK_LEAVE
      || leaveRequest?.reason?.code === ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE
      || leaveRequest?.reason?.code === ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE
      || leaveRequest?.reason?.code === ReasonLeaveCodes.MATERNITY_LEAVE
    );
    const workDays = differenceInBusinessDays(addDays(endOfMonth(now), 1), startOfMonth(now)) - holidayInMonth.length;
    const normalDays = (new Date().getMonth() === now.getMonth()) ? differenceInBusinessDays(addDays(now, 1), startOfMonth(now))
      : differenceInBusinessDays(addDays(endOfMonth(now), 1), startOfMonth(now));
    const reducerOt = (accumulator: number, item: RequestEntity) => {
      return accumulator + item['days'];
    };
    const otDays = otRequests.reduce(reducerOt, INIT_VALUE);
    const reducerLeave = (accumulator: number, item: RequestEntity) => {
      return accumulator + item['days'];
    };
    const leaveDays = leaveUnpaid.reduce(reducerLeave, INIT_VALUE);
    const reducerWorkDay = (accumulator: number, item: any) => {
      return accumulator + item['work'];
    };
    const workDayOfUserCurrents = rows.reduce(reducerWorkDay, INIT_VALUE);
    const actualDays = workDayOfUserCurrents - leaveDays + otDays;
    const totalOtHours = otRequests.reduce((sum, item) => {
      return sum + item['hours'];
    }, INIT_VALUE)
    const totalWorkHours = (this.__totalWorkHours(timeKeepings) / 3600000);
    return { otDays, workDays, normalDays, actualDays, totalOtHours, totalWorkHours };
  }

  async fetchOffDaysByUserId(user: UserIdentity, date: string): Promise<UserOffDaysRes> {
    const now = date ? new Date(date) : new Date();
    const INIT_VALUE = 0;
    let countLeaveRequest: { type?: string, title?: string, total?: number }[] = [];
    const userQuery = await this.repo.findOne({ where: { id: user?.sub } });
    const leaveRequests = await this.requestService.find({
      where: {
        userId: user?.sub,
        startAt: MoreThanOrEqual(startOfMonth(now)),
        endAt: LessThanOrEqual(endOfMonth(now)),
        type: RequestTypes.LEAVE,
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason']
    });
    const userTimekeepings = await this.timekeepingRepository.find({ where: { userId: user?.sub } })
    const listTimekeeping = userTimekeepings.filter(v => {
      const currentDate = v?.inAt ?? v?.outAt;
      return isBefore(new Date(currentDate), endOfMonth(now)) && isAfter(new Date(currentDate), startOfMonth(now));
    })
    const holidays = await this.ConfigHolidayRepository.find();
    const leaveUnpaids = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code === ReasonLeaveCodes.WITHOUT_PAY_LEAVE ||
      leaveRequest?.reason?.code === ReasonLeaveCodes.SICK_LEAVE ||
      leaveRequest?.reason?.code === ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE ||
      leaveRequest?.reason?.code === ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE ||
      leaveRequest?.reason?.code === ReasonLeaveCodes.MATERNITY_LEAVE
    );
    const leavePaids = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code !== ReasonLeaveCodes.WITHOUT_PAY_LEAVE &&
      leaveRequest?.reason?.code !== ReasonLeaveCodes.SICK_LEAVE &&
      leaveRequest?.reason?.code !== ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE &&
      leaveRequest?.reason?.code !== ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE &&
      leaveRequest?.reason?.code !== ReasonLeaveCodes.MATERNITY_LEAVE
    );
    const reducerLeaveUnpaid = (accumulator: number, item: RequestEntity) => {
      return accumulator + item['days'];
    };
    const offDaysInMonthUnpaid = leaveUnpaids.reduce(reducerLeaveUnpaid, INIT_VALUE);
    const reducerLeavePaid = (accumulator: number, item: RequestEntity) => {
      return accumulator + item['days'];
    };
    const offDaysInMonthPaid = leavePaids.reduce(reducerLeavePaid, INIT_VALUE);
    const errorByUser = userQuery?.flexibleTime ? [] : listTimekeeping;
    const lateError = this.__getErrorTimekeeping(errorByUser, userQuery, holidays)?.lateError;
    const soonError = this.__getErrorTimekeeping(errorByUser, userQuery, holidays)?.soonError;
    const notOnTimes = lateError.length;
    const offOTDays = userQuery?.offOtDays;
    const remainingDays = userQuery?.offDays;
    const reserveOffDays = userQuery?.reserveOffDays;
    const reserveOffOtDays = userQuery?.reserveOffOtDays;
    const soon = soonError.length;
    const listError = lateError.concat(soonError);
    for (const leave of leaveRequests) {
      if (countLeaveRequest.find(v => v?.type === leave?.reason?.code)?.total) {
        countLeaveRequest.find(v => v?.type === leave?.reason?.code).total += leave?.days;
      } else {
        countLeaveRequest.push({ type: leave?.reason?.code, title: leave?.reason?.title, total: leave?.days });
      }
    }
    const totalOffDays = (offDaysInMonthPaid + offDaysInMonthUnpaid) ?? 0;
    return { offOTDays, notOnTimes, remainingDays, offDaysInMonthPaid, offDaysInMonthUnpaid, soon, listError, reserveOffDays, reserveOffOtDays, countLeaveRequest, totalOffDays };
  }

  __getErrorTimekeeping(userTimekeepings: TimeKeepingEntity[], user: UserEntity, holidays: ConfigHolidayEntity[]) {
    const lateError = [];
    const soonError = [];
    const defaultDate = '01/01/2023';
    const __newError = (userId?: string, time?: string, type?: string) => ({ userId, time, type });
    for (const userTimekeeping of userTimekeepings) {
      const currentTime = userTimekeeping?.inAt ?? userTimekeeping?.outAt;
      const userWorkingHour = user?.userWorkingHour.find(v => startOfDay(new Date(v?.startAt)).getTime() <= new Date(currentTime).getTime() && endOfDay(new Date(v?.endAt)).getTime() >= new Date(currentTime).getTime() );
      let checkInLate = false, checkOutSoon = false;
      let isHoliday = false;
      let startHoursAtMorningWork = userWorkingHour?.startWorkingHour ? new Date(`${defaultDate} ${userWorkingHour?.startWorkingHour}`).getHours() : START_HOURS_AT_MORNING_WORK;
      let startMinutesAtMorningWork = userWorkingHour?.startWorkingHour ? new Date(`${defaultDate} ${userWorkingHour?.startWorkingHour}`).getMinutes() : START_MINUTES_AT_MORNING_WORK;
      let endHoursAtAfternoonWork = userWorkingHour?.endWorkingHour ? new Date(`${defaultDate} ${userWorkingHour?.endWorkingHour}`).getHours() : END_HOURS_AT_AFTERNOON_WORK;
      let endMinutesAtAfternoonWork = userWorkingHour?.endWorkingHour ? new Date(`${defaultDate} ${userWorkingHour?.endWorkingHour}`).getMinutes() : END_MINUTES_AT_AFTERNOON_WORK;

      //check late and soon
      if (userTimekeeping?.inAt && ((getHours(userTimekeeping?.inAt) === startHoursAtMorningWork && getMinutes(userTimekeeping?.inAt) > startMinutesAtMorningWork)
        || (getHours(userTimekeeping?.inAt) > startHoursAtMorningWork && getHours(userTimekeeping?.inAt) <= END_HOURS_AT_MORNING_WORK))) {
        checkInLate = true;
      }
      if (userTimekeeping?.outAt && ((getHours(userTimekeeping?.outAt) === endHoursAtAfternoonWork && getMinutes(userTimekeeping?.outAt) < endMinutesAtAfternoonWork)
        || (getHours(userTimekeeping?.outAt) < endHoursAtAfternoonWork && getHours(userTimekeeping?.outAt) >= START_HOURS_AT_AFTERNOON_WORK))) {
        checkOutSoon = true;
      }

      const inAtInsert = userTimekeeping?.inAt ? format(new Date(userTimekeeping?.inAt), 'yyyy-MM-dd HH:mm:ss') : '';
      const outAtInsert = userTimekeeping?.outAt ? format(new Date(userTimekeeping?.outAt), 'yyyy-MM-dd HH:mm:ss') : '';
      isHoliday = this._checkHoliday(holidays, currentTime);

      if (userTimekeeping?.inAt && checkInLate && !isWeekend(new Date(currentTime)) && !isHoliday) {
        lateError.push(__newError(user?.id, inAtInsert, TimekeepingError.LATE));
      }
      if (userTimekeeping?.outAt && checkOutSoon && !isWeekend(new Date(currentTime)) && !isHoliday) {
        soonError.push(__newError(user?.id, outAtInsert, TimekeepingError.SOON));
      }
    }
    return { lateError, soonError };
  }

  async listBackupOffDay() {
    const data = await this.backupOffDayRepository.find();
    data.sort((o1, o2) => o1?.createdAt.getTime() - o2?.createdAt.getTime());
    return { data }
  }

  async importFileUser(userIdentity: UserIdentity, file: Express.Multer.File) {
    const fileExt = path.extname(file.originalname);
    if (!['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype) || fileExt !== '.xlsx') {
      return false;
    }

    let XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    const data = XLSX.utils.sheet_to_json(ws, {
      header: 1,
      raw: false,
      dateNF: 'yyyy-mm-dd',
    });
    const users = await this.repo.find({ withDeleted: true });
    const departments = await this.departmentRepository.find({ relations: ['company'] });
    const companyInData = await this.companyRepository.find({ select: ['id', 'code'] });
    const roles = await this.roleRepository.find();
    const hasFamily = 'đã có gia đình';
    const CCU = 10;
    const defaultErrorUser = 'No Username';
    let userErrors = [];
    let mapManager = new Map();
    for (const user of users) {
      mapManager.set(`${user?.username?.toLocaleLowerCase()}`, user?.username);
    }
    const convertDate = (date: any) => {
      const [stringMonth, stringDay, stringYear] = date.split('/');
      const day = parseInt(stringDay, 10);
      const month = parseInt(stringMonth, 10);
      const year = parseInt(stringYear, 10);
      if (isNaN(day) || isNaN(month) || isNaN(year)) {
        return null;
      }
      const rsDate = new Date(year, month - 1, day);
      return rsDate;
    }
    let promises = [];
    for (const item of data) {

      if (!(item[2] === 'Tài khoản' || item[4] === 'Thông tin trong doanh nghiệp')) {
        const user: CreateUserDto = new CreateUserDto();
        let userUpdate: UserEntity;
        let isHadUsername = false;
        for (const itemUser of users) {
          if (itemUser?.username?.toLocaleLowerCase() === item[2]?.toLocaleLowerCase()) {
            isHadUsername = true;
            userUpdate = itemUser;
            break;
          }
        }

        let password = 'password';
        password = bcrypt.hashSync(item[2]?.toLocaleLowerCase() + '@123', USER_SALT_PASSWORD);
        if (!isHadUsername) user.username = item[2]?.toLocaleLowerCase().trim();
        user.fullname = item[3]?.trim();

        //gender
        const gender = item[4]?.trim();
        user.gender = gender === "Nam" ? UserGender.Male : UserGender.Female;
        //level
        user.level = item[5]?.trim();
        //departmentID
        const companyCode = item[9]?.toUpperCase();
        const companyId = companyInData.find(v => v?.code === companyCode)?.id;
        for (const department of departments) {
          if (department?.code?.toUpperCase() === item[6]?.toUpperCase() && companyId === department?.company?.id) {
            user.departmentId = department?.id;
            break;
          }
        }
        if (!user?.departmentId || (!user?.username && !isHadUsername)) {
          userErrors.push(item[2]?.trim() ?? defaultErrorUser);
          continue;
        }
        //team
        user.team = item[7]?.trim();
        //position
        user.position = item[8]?.trim();
        //manager
        user.manager = item[10]?.trim() ?? '';
        if (item[10] && mapManager.get(item[10]?.trim()?.toLocaleLowerCase())) {
          user.manager = mapManager.get(item[10]?.trim()?.toLocaleLowerCase())
        } else {
          userErrors.push(item[2]?.trim() ?? defaultErrorUser);
          continue;
        }
        //email
        if (item[11]?.trim()) {
          user.email = item[11]?.trim();
        } else {
          userErrors.push(item[2]?.trim() ?? defaultErrorUser);
          continue;
        }
        //phone
        user.phone = item[12]?.trim() ?? '';
        //entryDate
        if (item[13] && isValidDate(new Date(item[13]))) user.entryDate = new Date(item[13]);
        if (item[13] && !isValidDate(new Date(item[13]))) {
          userErrors.push(item[2]?.trim() ?? defaultErrorUser);
          continue;
        }
        //startWorkDay
        if (item[14] && isValidDate(new Date(item[14]))) user.startWorkDay = new Date(item[14]);
        if (item[14] && !isValidDate(new Date(item[14]))) {
          userErrors.push(item[2]?.trim() ?? defaultErrorUser);
          continue;
        }
        //birthday
        if (item[15] && isValidDate(new Date(item[15]))) user.birthday = new Date(item[15]);
        if (item[15] && !isValidDate(new Date(item[15]))) {
          userErrors.push(item[2]?.trim() ?? defaultErrorUser);
          continue;
        }
        // userInformation
        let userInformation: any = {};
        // personalEmail
        userInformation.personalEmail = item[16]?.trim() ?? '';
        // citizenIdentification
        userInformation.citizenIdentification = item[17]?.trim() ?? '';
        // dateOfIssue
        if (item[18] && isValidDate(new Date(item[18]))) userInformation.dateOfIssue = new Date(item[18]);
        if (item[18] && !isValidDate(new Date(item[18]))) {
          userErrors.push(item[2]?.trim() ?? defaultErrorUser);
          continue;
        }
        // placeOfIssue
        userInformation.placeOfIssue = item[19]?.trim() ?? '';
        // addressOfHouseholdBook 
        userInformation.addressOfHouseholdBook = item[20]?.trim() ?? '';
        // currentAddress
        userInformation.currentAddress = item[21]?.trim() ?? '';
        // nationality
        userInformation.nationality = item[22]?.trim() ?? '';
        // nation
        userInformation.nation = item[23]?.trim() ?? '';
        // religion
        userInformation.religion = item[24]?.trim() ?? '';
        // maritalStatus
        const maritalStatus = item[25]?.trim() && item[25]?.trim()?.toLocaleLowerCase() === hasFamily.toLocaleLowerCase() ? UserMaritalStatus.MARRIED : UserMaritalStatus.SINGLE;
        userInformation.maritalStatus = maritalStatus;
        // family
        if (item[26] && item[26]?.trim()?.length > 0 && maritalStatus === UserMaritalStatus.MARRIED && isValidJson(item[26]?.trim())) userInformation.family = JSON.parse(item[26].trim());
        if (item[26] && item[26]?.trim()?.length > 0 && maritalStatus === UserMaritalStatus.MARRIED && !isValidJson(item[26]?.trim())) {
          userErrors.push(item[2]?.trim() ?? defaultErrorUser);
          continue;
        }
        // bankAccountNumber
        userInformation.bankAccountNumber = item[27]?.trim() ?? '';
        // bank
        userInformation.bank = item[28]?.trim() ?? '';
        // taxCode
        userInformation.taxCode = item[29]?.trim() ?? '';
        // socialInsuranceCode
        userInformation.socialInsuranceCode = item[30]?.trim() ?? '';
        // socialInsuranceBook
        userInformation.socialInsuranceBook = item[31]?.trim() ?? '';
        // qualification
        userInformation.qualification = item[32]?.trim() ?? '';
        // specialized
        userInformation.specialized = item[33]?.trim() ?? '';
        // schoolName
        userInformation.schoolName = item?.[34]?.trim() ?? '';
        // graduationYear
        if (item[35] && isValidDate(new Date(item[35]))) userInformation.graduationYear = new Date(item[35]);
        if (item[35] && !isValidDate(new Date(item[35]))) {
          userErrors.push(item[2]?.trim() ?? defaultErrorUser);
          continue;
        }
        // seniority
        userInformation.seniority = item[36]?.trim() ?? '';
        // certificates
        if (item[37]?.trim() && isValidJson(item[37]?.trim())) userInformation.certificates = JSON.parse(item[37]?.trim());
        if (item[37]?.trim() && !isValidJson(item[37]?.trim())) {
          userErrors.push(item[2]?.trim() ?? defaultErrorUser);
          continue;
        }
        // contactPerson
        let contactName = item[38]?.trim() ?? '';
        let contactRelation = item[39]?.trim() ?? '';
        let contactPhone = item[40]?.trim() ?? '';
        let contactAddress = item[41]?.trim() ?? '';
        userInformation.contactPerson = [{
          fullName: contactName ?? '',
          relation: contactRelation ?? '',
          phone: contactPhone ?? '',
          address: contactAddress ?? '',
        }]
        user.userInformation = JSON.stringify(userInformation);

        if (!isHadUsername && user?.username && user?.departmentId) {
          promises.push(this.repo.save({ ...user, password, roleId: UserRoles.MEMBER }));
        }
        if (isHadUsername && userUpdate) promises.push(this.repo.update(userUpdate.id, user));
      }
    }
    if (userErrors.length > 0) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_IMPORT_USER_ERROR_DATA, userErrors);
    }

    const totalBatch = Math.ceil(promises.length / CCU)
    for (let i = 0; i < totalBatch; i++) {
      const batch = promises.splice(0, CCU)
      await Promise.all(batch)
    }
  }

  async startUploadFile(userIdentity: UserIdentity, file: Express.Multer.File) {
    const fileExt = path.extname(file.originalname);
    if (!['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype)) {
      return false;
    }

    if (fileExt !== '.xlsx') {
      return false;
    }

    let XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    const data = XLSX.utils.sheet_to_json(ws, {
      header: 1,
      raw: false,
      dateNF: 'yyyy-mm-dd',
    });

    const users = await this.repo.find();
    const department = await this.departmentRepository.find({ relations: ['company'] });
    const contractInData = await this.contractService.find();
    const contractHDTVInData = await this.contractService.findOne({ code: 'HDTV' });
    const typeEmployeesInData = await this.contractHistoryService.find();
    const companyInData = await this.companyRepository.find();
    const listUsers: CreateUserDto[] = [];
    const listUsersUpdate: UserEntity[] = [];
    const contractHistoryList: CreateContractHistory[] = [];
    const contractHistoryListUpdate: CreateContractHistory[] = [];

    data.map(async item => {
      if (!(item[0] == 'STT' || item[1] == 0 || item[3] === '0' || !item[2])) {

        const user: CreateUserDto = new CreateUserDto();
        let userUpdate: UserEntity;
        let haveUserName = false;
        for (const itemUser of users) {
          if (itemUser?.username?.toLocaleLowerCase() === item[2]?.toLocaleLowerCase()) {
            haveUserName = true;
            userUpdate = itemUser;
            break;
          }
        }
        const role: RoleEntity = { id: 4, name: 'Member' };

        let password = 'password';
        password = bcrypt.hashSync(item[2]?.toLocaleLowerCase() + '@123', USER_SALT_PASSWORD);

        user.password = password;
        user.username = item[2]?.toLocaleLowerCase()?.trim();
        user.fullname = item[3]?.trim();

        // gender
        const gender = item[4]?.trim();
        if (gender === 'Nam') {
          user.gender = UserGender?.Male;
        } else if (gender === 'Nữ') {
          user.gender = UserGender?.Female;
        }

        //Level of members
        const level = item[5]?.trim();
        switch (level) {
          case 'Nhân viên':
            user.level = UserLevel.STAFF;
            break;
          case 'Nhân Viên':
            user.level = UserLevel.STAFF;
            break;
          case 'Leader':
            user.level = UserLevel.LEADER;
            break;
          case 'Sub Leader':
            user.level = UserLevel.SUB_LEADER;
            break;
          case 'CTO':
            user.level = UserLevel.CTO;
            break;
          case 'CEO':
            user.level = UserLevel.CEO;
            break;
          case 'Manager':
            user.level = UserLevel.MANAGER;
          default:
            break;
        }

        (item[7]?.trim() == 'Tuyển dụng') ? user.team = 'HR' : user.team = item[7]?.trim();

        //convert positon
        const position = item[8]?.trim();
        switch (position) {
          case 'CEO':
            user.position = UserPosition.CEO;
            break;
          case 'CTO':
            user.position = UserPosition.CTO;
            break;
          case 'Leader':
            user.position = UserPosition.LEADER;
            break;
          case 'Sub Leader':
            user.position = UserPosition.SUB_LEADER;
            break;
          case 'Annotator':
            user.position = UserPosition.ANNOTATOR;
            break;
          case 'Tester':
            user.position = UserPosition.TESTER;
            break;
          case 'BA':
            user.position = UserPosition.BA;
            break;
          case 'Developer':
            user.position = UserPosition.DEVELOPER;
            break;
          case 'Manager':
            user.position = UserPosition.MANAGER;
            break;
          case 'Policy và L&D':
            user.position = UserPosition.POLICY_LD;
            break;
          case 'IC':
            user.position = UserPosition.IC;
            break;
          case 'Tuyển dụng':
            user.position = UserPosition.HR;
            break;
          case 'Marketing':
            user.position = UserPosition.MARKETING;
            break;
          case 'Sales':
            user.position = UserPosition.SALES;
            break;
          case 'Finance':
            user.position = UserPosition.FINANCE;
            break;
          case 'Admin':
            user.position = UserPosition.ADMIN;
            break;
          case 'IT':
            user.position = UserPosition.IT;
            break;
          case 'Lotus Academy':
            user.position = UserPosition.LOTUS_ACADEMY;
            break;
          default:
            break;
        }

        const companyCode = item[9]?.toUpperCase();
        let companyId = '';
        for (const company of companyInData) {
          if (company.code === companyCode) {
            companyId = company.id;
          }
        }

        user.manager = item[10]?.trim()?.toLocaleLowerCase();
        user.email = item[11]?.toLocaleLowerCase()?.trim();
        user.phone = item[12]?.trim();
        const listNumberBirt = item[15]?.split('/');
        const day = parseInt(listNumberBirt[0], 10);
        const month = parseInt(listNumberBirt[1], 10);
        const year = parseInt(listNumberBirt[2], 10);
        const dateBirthday = new Date(year, month - 1, day);
        user.birthday = dateBirthday;

        // file departmentID
        let departmentId = '';
        let dep = {};
        for (const i of department) {
          if (i?.code?.toUpperCase() === item[6]?.toUpperCase() && companyId === i?.company?.id) {
            departmentId = i?.id;
            user.departmentId = i?.id;
            dep = i;
            break;
          } else if (item[6]?.toUpperCase()?.search(i?.code?.toUpperCase()) != -1 && i?.company?.id === companyId) {
            departmentId = i?.id;
            user.departmentId = i?.id;
            dep = i;
            break;
          }
        }

        user.departmentId = departmentId;
        const listNumberWork = item[14]?.split('/');
        const dayWork = parseInt(listNumberWork[0], 10);
        const monthWork = parseInt(listNumberWork[1], 10);
        const yearWork = parseInt(listNumberWork[2], 10);
        const dateWork = new Date(yearWork, monthWork - 1, dayWork);
        user.startWorkDay = dateWork;
        let haveLeaveDayInYear = 0;
        const now = new Date();
        const listNumberDatePro = item[13]?.split('/');
        const dayTimePro = parseInt(listNumberDatePro[0], 10);
        const monthTimePro = parseInt(listNumberDatePro[1], 10);
        const yearTimePro = parseInt(listNumberDatePro[2], 10);

        const datePro = new Date(yearTimePro, monthTimePro - 1, dayTimePro);
        user.entryDate = datePro;


        if (yearWork === now.getFullYear()) {
          (now.getDate() <= 15) ? haveLeaveDayInYear = now.getMonth() - monthWork + 1 : haveLeaveDayInYear = now.getMonth() - monthWork + 2;

        } else if (yearWork < now.getFullYear()) {
          (now.getDate() <= 15) ? haveLeaveDayInYear = now.getMonth() : haveLeaveDayInYear = now.getMonth() + 1;
        }

        /**
        * Reset off OT days of user
        * Reset off days of user
        * only use when deleted requests in database
        */
        if (userUpdate && departmentId) { userUpdate.departmentId = departmentId; }

        const contract = item[16]?.trim();
        let contractCode = '';
        switch (contract) {
          case 'HĐKXĐTH':
            contractCode = UserContract.HDKXDTH;
            break;
          case 'HĐCT 1 năm':
            contractCode = UserContract.HDCT_1_NAM;
            break;
          case 'HĐCT 2 năm':
            contractCode = UserContract.HDCT_2_NAM;
            break;
          case 'HĐTV':
            contractCode = UserContract.HDTV;
            break;
          default:
            contractCode = '';
            break;
        }

        (contractCode && contractCode !== UserContract.HDTV) ? (user.offDays = haveLeaveDayInYear) : (user.offDays = 0);

        for (const contractData of contractInData) {
          if (contractCode === contractData?.code) {
            user.contractId = contractData?.id;
            break;
          }
        }

        user.role = role;

        if (!haveUserName) {
          listUsers.push(user);
          if (item[13]?.trim() && item[14]) {
            const contractHistory = new CreateContractHistory();
            contractHistory.username = item[2]?.toLocaleLowerCase()?.trim();
            const listNumberWork = item[13]?.split('/');
            const dayWork = parseInt(listNumberWork[0], 10);
            const monthWork = parseInt(listNumberWork[1], 10);
            const yearWork = parseInt(listNumberWork[2], 10);
            const dateWork = new Date(yearWork, monthWork - 1, dayWork);

            // end at
            const listNumberWork1 = item[14]?.split('/');
            const dayWork1 = parseInt(listNumberWork1[0], 10);
            const monthWork1 = parseInt(listNumberWork1[1], 10);
            const yearWork1 = parseInt(listNumberWork1[2], 10);
            const dateWork1 = new Date(yearWork1, monthWork1 - 1, dayWork1 - 1);

            contractHistory.endAt = dateWork1;
            contractHistory.startAt = dateWork;
            contractHistory.status = 'PROBATIONARY_STAFF';
            contractHistory.contractId = contractHDTVInData?.id;
            if (!(dayWork === dayWork1 && monthWork === monthWork1 && yearWork === yearWork1)) {
              contractHistoryList.push(contractHistory);
            }
          }
          if (item[14]?.trim() && contractCode !== UserContract.HDTV) {
            const contractHistory = new CreateContractHistory();
            contractHistory.username = item[2]?.toLocaleLowerCase()?.trim();
            const listNumberWork = item[14]?.split('/');
            const dayWork = parseInt(listNumberWork[0], 10);
            const monthWork = parseInt(listNumberWork[1], 10);
            const yearWork = parseInt(listNumberWork[2], 10);
            const dateWork = new Date(yearWork, monthWork - 1, dayWork);
            contractHistory.startAt = dateWork;
            contractHistory.status = 'OFFICIAL_STAFF';
            contractHistory.contractId = user?.contractId;

            //end at
            switch (contractCode) {
              case UserContract.HDKXDTH:
                contractHistory.endAt = new Date(dateWork?.getFullYear() + 100, dateWork?.getMonth(), dateWork?.getDate() - 1);
                break;
              case UserContract.HDCT_1_NAM:
                contractHistory.endAt = new Date(dateWork?.getFullYear() + 1, dateWork?.getMonth(), dateWork?.getDate() - 1);
                break;
              case UserContract.HDCT_2_NAM:
                contractHistory.endAt = new Date(dateWork?.getFullYear() + 2, dateWork?.getMonth(), dateWork?.getDate() - 1);
                break;
              default:
                break;
            }
            contractHistoryList.push(contractHistory);
          }
        }
        if (userUpdate) {
          listUsersUpdate.push(userUpdate);

          /** update contract history */
          if (item[13]?.trim() && item[14]) {
            let contractHistoryUpdate: ContractHistoryEntity;
            let username = item[2]?.toLocaleLowerCase()?.trim();
            const listNumberWork = item[13]?.split('/');
            const dayWork = parseInt(listNumberWork[0], 10);
            const monthWork = parseInt(listNumberWork[1], 10);
            const yearWork = parseInt(listNumberWork[2], 10);
            const dateWork = new Date(yearWork, monthWork - 1, dayWork);

            // end at
            const listNumberWork1 = item[14]?.split('/');
            const dayWork1 = parseInt(listNumberWork1[0], 10);
            const monthWork1 = parseInt(listNumberWork1[1], 10);
            const yearWork1 = parseInt(listNumberWork1[2], 10);
            const dateWork1 = new Date(yearWork1, monthWork1 - 1, dayWork1 - 1);

            if (!(dayWork === dayWork1 && monthWork === monthWork1 && yearWork === yearWork1)) {
              for (const t of typeEmployeesInData) {
                if (t?.startAt?.getTime() === dateWork?.getTime() && t.username === username && t.status === 'PROBATIONARY_STAFF') {
                  contractHistoryUpdate = t;
                  break;
                }
              }
              if (contractHistoryUpdate) {
                contractHistoryUpdate.contractId = contractHDTVInData?.id;
                contractHistoryListUpdate.push(contractHistoryUpdate);
              }
            }
          }
          if (item[14]?.trim() && contractCode !== UserContract.HDTV) {
            let contractHistoryUpdate: ContractHistoryEntity;
            let username = item[2]?.toLocaleLowerCase()?.trim();
            const listNumberWork = item[14]?.split('/');
            const dayWork = parseInt(listNumberWork[0], 10);
            const monthWork = parseInt(listNumberWork[1], 10);
            const yearWork = parseInt(listNumberWork[2], 10);
            const dateWork = new Date(yearWork, monthWork - 1, dayWork);
            const contractId = user?.contractId;

            for (const t of typeEmployeesInData) {
              if (t?.startAt?.getTime() === dateWork?.getTime() && t?.username === username && t?.status === 'OFFICIAL_STAFF') {
                contractHistoryUpdate = t;
                break;
              }
            }
            if (contractHistoryUpdate && contractId) {
              contractHistoryUpdate.contractId = contractId;
              contractHistoryListUpdate.push(contractHistoryUpdate);
            }
          }
        }
      }
    });

    await this.repo.save(listUsers);
    await this.contractHistoryService.save(contractHistoryList);
    await this.contractHistoryService.save(contractHistoryListUpdate);
    await this.repo.save(listUsersUpdate);
  }

  /** upload CTV */
  async startUploadFileCollaborators(file: Express.Multer.File) {
    const fileExt = path.extname(file.originalname);
    if (!['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype)) {
      return false;
    }

    if (fileExt !== '.xlsx') {
      return false;
    }

    let XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const ws = wb.Sheets['CTV&Internship'];
    const data = XLSX.utils.sheet_to_json(ws, {
      raw: false,
    });

    const users = await this.repo.find();
    const department = await this.departmentRepository.find();
    const contractCTVInData = await this.contractService.findOne({ code: 'CTV' });
    const typeEmployeesInData = await this.contractHistoryService.find();

    const listUsers: CreateUserDto[] = [];
    const listUsersUpdate: UserEntity[] = [];
    const contractHistoryList: CreateContractHistory[] = [];

    data.forEach(u => {
      // user already in the database
      let userUpdate: UserEntity;

      /** */
      const userCreate: CreateUserDto = new CreateUserDto();
      const contractHistory = new CreateContractHistory();
      const username = u['__EMPTY_2']?.trim()?.toLocaleLowerCase();
      const fullname = u['__EMPTY_3']?.trim()?.toLocaleLowerCase();
      const startAtRoot = u['Mốc thời gian'];
      const endAtRoot = u['__EMPTY_9'];

      if (u['Thông tin chung'] !== 'Status' && u['__EMPTY_2'] && u['__EMPTY_3']) {
        /** get infomation from data of excel file */
        const status = u['Thông tin chung']?.trim()?.toLocaleLowerCase();
        const role: RoleEntity = { id: 4, name: 'Member' };
        const genderString = u['Thông tin trong doanh nghiệp']?.trim();
        const departmentString = u['__EMPTY_4']?.trim();
        const teamString = u['__EMPTY_5']?.trim();
        const managerString = u['__EMPTY_6']?.trim();
        const emailString = u['__EMPTY_7']?.trim()?.toLocaleLowerCase();
        const numberPhone = u['__EMPTY_8']?.trim();
        const dob = u['Thông tin cá nhân'];

        // create new user
        userCreate.username = username;
        userCreate.fullname = fullname;
        userCreate.role = role;

        let departmentId = '';
        for (const i of department) {
          if (i?.code?.toUpperCase() === departmentString?.toUpperCase()) {
            departmentId = i?.id;
            break;
          } else if (departmentString?.toUpperCase()?.search(i?.code?.toUpperCase()) != -1) {
            departmentId = i?.id;
            break;
          } else if (i?.code?.toUpperCase()?.search(departmentString?.toUpperCase()) != -1) {
            departmentId = i?.id;
            break;
          }
        }
        userCreate.departmentId = departmentId;

        if (genderString === 'Nam') {
          userCreate.gender = UserGender?.Male;
        } else if (genderString === 'Nữ') {
          userCreate.gender = UserGender?.Female;
        }

        userCreate.password = bcrypt.hashSync(username + '@123', USER_SALT_PASSWORD);
        userCreate.team = teamString;
        userCreate.manager = managerString;
        emailString ? (userCreate.email = emailString) : (userCreate.email = username + '@ltsgroup.tech');
        userCreate.phone = numberPhone;
        if (dob) userCreate.birthday = new Date(dob);
        userCreate.contractId = contractCTVInData?.id;
        contractHistory.username = username;
        contractHistory.status = StatusContract.COLLABORATORS;
        contractHistory.startAt = new Date(startAtRoot);
        contractHistory.endAt = new Date(endAtRoot);
        contractHistory.contractId = contractCTVInData?.id;

        for (const user of users) {
          if (username === user?.username) {
            /** find user in the database */
            userUpdate = user;
            if (status === 'out') {
              listUsersUpdate.push({ ...user, isActive: false });
            }
            if (!contractHistory.endAt) {
              const entryDate = new Date(user.entryDate);
              contractHistory.endAt = new Date(entryDate?.getFullYear(), entryDate?.getMonth(), entryDate?.getDate() - 2, 23, 58, 59);
            }
            if (!user?.contractId) {
              listUsersUpdate.push({ ...user, contractId: contractCTVInData?.id });
            }
            break;
          }
        }
        /** */
        /** if not user in the database*/
        let userDuplicate = false;
        if (!userUpdate) {
          /**check duplicate user in excel */
          for (const user of listUsers) {
            if (user.username === username) {
              userDuplicate = true;
              break;
            }
          }
          /**
           * fix agian date contractHistory
           * if duplicate user in excel then set again end date
           */
          if (userDuplicate) {
            for (const contractHistoryFix of contractHistoryList) {
              if (contractHistoryFix.username === username) {
                contractHistoryFix.endAt = new Date(endAtRoot);
                break;
              }
            }
          }
          if (!userDuplicate) {
            listUsers.push(userCreate);
          }
        }
        /**
         * check if the object is in the database
         */
        let haveTypeHistory = false;
        for (const t of typeEmployeesInData) {
          if (t?.username === username) {
            haveTypeHistory = true;
            break;
          }
        }

        //check contract duplicate in excel
        let contractHistoryDuplicate = false;
        for (const c of contractHistoryList) {
          if (c.username === contractHistory?.username) {
            if (contractHistory?.endAt && endAtRoot) {
              c.endAt = contractHistory?.endAt;
            }
            contractHistoryDuplicate = true;
            break;
          }
        }
        /*
         * create contract history
         */
        if (userUpdate && !haveTypeHistory && startAtRoot && !contractHistoryDuplicate && contractHistory?.startAt?.toString() !== 'Invalid Date') {
          contractHistoryList.push(contractHistory);
        }
      }
    });
    await this.repo.save(listUsers);
    await this.repo.save(listUsersUpdate);
    await this.contractHistoryService.save(contractHistoryList);
  }

  async getManyBaseIdAndName() {
    const users = await this.repo.find();
    const dataResult: UserIdAndName[] = [];
    users.forEach(item => {
      const user: UserIdAndName = { id: item?.id, username: item?.username, roleId: item.roleId };
      dataResult.push(user);
    });
    return dataResult;
  }

  async getManyBaseManager() {
    const users = await this.repo.find({ where: { roleId: UserRoles.PM } });
    return users.map(({ id, username }) => ({ username, id }))
  }

  async getPmByMember(userId?: string): Promise<userPm> {
    const userPm = await this.repo.findOne({ where: { id: userId } });
    if (!userPm) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_USER);
    const id = userPm?.id;
    const username = userPm?.username;
    return { id, username };
  }

  async _sheetHeadCount(sheet: Worksheet) {
    const result = [];
    const users = await this.repo.find({ where: { isActive: true } });
    const companyInData = await this.companyRepository.find();
    const contractCTVInData = await this.contractService.findOne({ code: 'CTV' });
    const departmentInData = await this.departmentRepository.find({ relations: ['company'] });

    /**Create sheet column*/
    sheet.columns = [
      { header: 'Entity', key: 'company' },
      { header: 'Type', key: 'type' },
      { header: 'Department', key: 'department' },
      { header: 'Total', key: 'numberUsers' },
    ]

    const _row = (company: string, type: string, department: string, numberUsers: number) => ({
      company,
      type,
      department,
      numberUsers
    });
    /**tìm trong mỗi company */
    companyInData.forEach(com => {
      let totalMemberInCompany = 0;
      const companyCode = com?.code;
      const companyId = com?.id;
      const userFilterCTV = users.filter(user => (user?.contractId === contractCTVInData?.id));
      const userFilterEMP = users.filter(user => (user?.contractId !== contractCTVInData?.id));

      // tìm tất cả các bộ phận trong một công ty.
      const departmentFilterCompany = departmentInData.filter(dep => {
        return (dep?.company?.id === companyId)
      })

      /**tìm theo CON */
      departmentFilterCompany.forEach(dep => {
        const departmentId = dep?.id;
        const departmentCode = dep?.code;
        let countUserInDepartment = 0;

        userFilterCTV.forEach(user => {
          if (user?.departmentId === departmentId) {
            countUserInDepartment++;
            totalMemberInCompany++;
          }
        });
        if (countUserInDepartment > 0) {
          result.push(_row(companyCode, 'CON', departmentCode, countUserInDepartment));
        }
      });

      /**tìm theo EMP */
      departmentFilterCompany.forEach(dep => {
        const departmentId = dep?.id;
        const departmentCode = dep?.code;
        let countUserInDepartment = 0;
        userFilterEMP.forEach(user => {
          if (user?.departmentId === departmentId) {
            countUserInDepartment++;
            totalMemberInCompany++;
          }
        });
        if (countUserInDepartment > 0) {
          result.push(_row(companyCode, 'EMP', departmentCode, countUserInDepartment));
        }
      });
      result.push(_row(companyCode + ' Total', '', '', totalMemberInCompany));
    });
    sheet.addRows(result);
  }

  async _sheetOffDay(sheet: Worksheet) {
    const result = [];
    const currentDateStart = new Date(); currentDateStart.setMonth(0);
    const currentDateEnd = new Date(); currentDateEnd.setMonth(11);
    const startAt = startOfMonth(currentDateStart);
    const endAt = endOfMonth(currentDateEnd);
    const users = await this.repo.find({ where: { isActive: true } });
    const companyInData = await this.companyRepository.find();
    const contractCTVInData = await this.contractService.findOne({ code: 'CTV' });
    const departmentInData = await this.departmentRepository.find({ relations: ['company'] });
    const requests = await this.requestService.find({
      where: {
        status: RequestStatuses.APPROVED,
        startAt: MoreThanOrEqual(startAt),
        endAt: LessThanOrEqual(endAt),
      }, relations: ['reason']
    });

    /**Create sheet column*/
    sheet.columns = [
      { header: 'Account', key: 'account' },
      { header: 'Tên', key: 'fullname' },
      { header: 'Số ngày nghỉ phép có', key: 'offDayHave' },
      { header: 'Số ngày đã nghỉ phép', key: 'offDayUsed' },
      { header: 'Số ngày nghỉ phép còn lại', key: 'offDay' },
      { header: 'Số ngày nghỉ bù OT có', key: 'offOTDayHave' },
      { header: 'Số ngày đã nghỉ OT', key: 'offOtDayUsed' },
      { header: 'Số ngày nghỉ bù OT còn lại', key: 'offOtDay' },
    ]

    sheet.getColumn(1).width = 20;
    sheet.getColumn(2).width = 20;
    sheet.getColumn(3).width = 30;
    sheet.getColumn(4).width = 30;
    sheet.getColumn(5).width = 30;
    sheet.getColumn(6).width = 30;
    sheet.getColumn(7).width = 30;
    sheet.getColumn(8).width = 30;

    const _row = (account: string, fullname: string, offDayHave: number, offDayUsed: number, offDay: number, offOTDayHave: number, offOtDayUsed: number, offOtDay: number) => ({
      account,
      fullname,
      offDayHave,
      offDayUsed,
      offDay,
      offOTDayHave,
      offOtDayUsed,
      offOtDay
    });

    users.forEach(user => {
      const userOTRequests = requests.filter(r => r?.userId === user?.id
        && r?.type === RequestTypes.OT
        && r?.reason?.code
        && [ReasonOTCodes.OT1.toString(), ReasonOTCodes.OT2.toString(), ReasonOTCodes.OT3.toString()].includes(r?.reason?.code));
      const userLeaveOT = requests.filter(r =>
        r?.userId === user?.id
        && r?.type === RequestTypes.LEAVE
        && r?.reason?.code
        && r?.reason?.code === ReasonLeaveCodes.COMPENSATIVE_LEAVE);
      const userLeaveAnnuals = requests.filter(r =>
        r?.userId === user?.id
        && r?.type === RequestTypes.LEAVE
        && r?.reason?.code
        && r?.reason?.code === ReasonLeaveCodes.ANNUAL_LEAVE);
      let totalOTHours = 0;
      let totalLeaveOTDays = 0;
      let totalLeaveDays = 0;
      let totalLeaveHave = 0;
      let totalLeaveDayRe = 0;
      let offOTDayHad = 0;
      let offOTDayRe = 0;
      for (const request of userOTRequests) {
        totalOTHours += request?.hours;
      }
      for (const leave of userLeaveOT) {
        totalLeaveOTDays += leave?.days;
      }
      for (const userLeaveAnnual of userLeaveAnnuals) {
        totalLeaveDays += userLeaveAnnual?.days;
      }
      totalLeaveHave = totalLeaveDays + user?.offDays;
      offOTDayHad = (totalOTHours / 8);
      offOTDayRe = offOTDayHad - totalLeaveOTDays;
      result.push(_row(user?.username, user?.fullname, totalLeaveHave, totalLeaveDays, user?.offDays, offOTDayHad, totalLeaveOTDays, offOTDayRe))
    })
    result.sort((row1, row2) => (row1.account >= row2?.account ? 1 : -1));
    sheet.addRows(result);
  }


  async downloadExcel(res: Response) {
    const book = new Workbook();
    const sheetHeadCount = book.addWorksheet();
    await this._sheetHeadCount(sheetHeadCount);
    const filename = `HeadCount`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=' + filename,
    });
    await book.xlsx.write(res);
    res.end();
  }

  async downloadExcelOffDay(res: Response) {
    const book = new Workbook();
    const sheetOffDay = book.addWorksheet();
    await this._sheetOffDay(sheetOffDay);
    const filename = `OffDay`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=' + filename,
    });
    await book.xlsx.write(res);
    res.end();
  }

  async userOffTodays() {
    const now = new Date();
    const requests = await this.requestService.find({
      where: { type: RequestTypes.LEAVE, status: RequestStatuses.APPROVED },
      select: ['id', 'userId', 'startAt', 'endAt', 'reasonId', 'type']
    });
    const userResult = [];
    let reasons = [];
    let requestOffTodays = [];
    let userIds = [];
    let userOffTodays = [];

    // get requets today
    if (requests && requests.length > 0) {
      requestOffTodays = requests.filter(v =>
        getYear(v?.startAt) === getYear(now)
        && getMonth(v?.startAt) === getMonth(now)
        && (getDate(now) >= getDate(v?.startAt) && getDate(now) <= getDate(v?.endAt))
        && (getHours(now) >= getHours(v?.startAt) && getHours(now) <= getHours(v?.endAt))
      );
    }
    // get arr userId and arr reason
    if (requestOffTodays && requestOffTodays.length > 0) {
      const raw = await this.reasonService.find();
      reasons = requestOffTodays.map(v => {
        const reason = raw.find(re => re?.id === v?.reasonId)
        return { id: v?.reasonId, userId: v?.userId, reasonTitle: reason?.title }
      })

      userIds = requestOffTodays.map(({ userId }) => (userId));
    }
    // get arr user off today
    if (userIds && userIds.length > 0) {
      userOffTodays = await this.repo.find({ where: { id: In([userIds]) }, select: ['id', 'username'] });
    }
    // map data user return
    if (requestOffTodays && requestOffTodays.length > 0 && userOffTodays && userOffTodays.length > 0) {
      for (const v of userOffTodays) {
        userResult.push({ id: v?.id, username: v?.username, reasonTitle: reasons.find(req => req?.userId === v?.id)?.reasonTitle });
      }
    }
    return userResult;
  }

  async saveUserHistory(user: UserEntity, type: string) {
    const userHistory = { userId: user?.id, username: user?.username, type, data: JSON.stringify(user) };
    await this.userHistoryRepository.save(userHistory);
  }
  async saveDataUserHistory(user: UserEntity, userUpdate: UserIdentity, type: string) {
    const data = { ...user, idUserUpdate: userUpdate?.sub }
    const userHistory = { userId: user?.id, username: user?.username, type, data: JSON.stringify(data) };
    return await this.userHistoryRepository.save(userHistory);
  }

  async resetUserOffDay(id: string, userUpdate: UserIdentity) {
    const user = await this.userRepository.findOne({ where: { id } });
    await this.saveDataUserHistory(user, userUpdate, UserHistoryTypes.RESET_USER_OFF_DAY_OFF_OT_DAY);
    const { offDays, offOtDays } = user;
    return this.userRepository.update(user?.id, { offDays, offOtDays });
  }

  async resetAllUserOffDay(userUpdate: UserIdentity) {
    const users = await this.userRepository.find();
    const userHistories = []
    const promises = []
    for (const user of users) {
      userHistories.push(this.saveDataUserHistory(user, userUpdate, UserHistoryTypes.RESET_USER_OFF_DAY_OFF_OT_DAY))
      promises.push(this.userRepository.update(user.id, { offDays: 0, offOtDays: 0 }))
    }
    const CCU = 10;
    const round = Math.ceil(userHistories.length / CCU);
    let startAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    for (let i = 0; i < round; i++) {
      await Promise.all(userHistories.splice(0, CCU))
      await Promise.all(promises.splice(0, CCU))
    }
    let endAt = add(new Date(), { seconds: 1 }).toISOString().slice(0, 19).replace('T', ' ');
    await this.backupOffDayRepository.save({ startAt, endAt });
    return { success: true };
  }

  async backupUserOffDay(idUser: string, userUpdate: UserIdentity, payload: BackupOffDayDto) {
    const { startAt, endAt, id } = payload;
    const backup = await this.backupOffDayRepository.findOne({ where: { id } })
    const user = await this.userRepository.findOne({ where: { id: idUser } })
    if (user) {
      const userHistory = await this.userHistoryRepository.findOne({
        where: {
          userId: user?.id,
          type: UserHistoryTypes.RESET_USER_OFF_DAY_OFF_OT_DAY,
          createdAt: Between(backup?.startAt, backup?.endAt)
        }
      })
      const data = JSON.parse(userHistory?.data);
      const { offDays, offOtDays } = data;
      await this.saveDataUserHistory(user, userUpdate, UserHistoryTypes.BACKUP_OFF_DAYS_OFF_OT_DAYS)
      await this.userRepository.update(userHistory.userId, { offDays, offOtDays });
    }
    return { success: true };
  }

  async backupAllUserOffDay(userUpdate: UserIdentity, payload: BackupOffDayDto) {
    const { startAt, endAt, id } = payload;
    const users = await this.userRepository.find({ withDeleted: true })
    const backup = await this.backupOffDayRepository.findOne({ where: { id } })
    if (!backup) {
      throw new CBadRequestException(ErrorMessages.NOT_FOUND_BACKUP_DATA);
    }
    let mapUser = new Map();
    for (const user of users) {
      mapUser.set(`${user?.id}`, user);
    }
    const userHistories = await this.userHistoryRepository.find({
      where: {
        type: UserHistoryTypes.RESET_USER_OFF_DAY_OFF_OT_DAY,
        createdAt: Between(backup?.startAt, backup?.endAt)
      }
    })
    const userHistoryPromises = [];
    const promises = [];
    for (const userHistory of userHistories) {
      const data = JSON.parse(userHistory?.data);
      const { offDays, offOtDays } = data;
      if (data && mapUser.get(userHistory?.userId)) {
        userHistoryPromises.push(this.saveDataUserHistory(mapUser.get(userHistory?.userId), userUpdate, UserHistoryTypes.BACKUP_OFF_DAYS_OFF_OT_DAYS))
        promises.push(this.userRepository.update(userHistory.userId, { offDays, offOtDays }))
      }
    }
    const CCU = 10;
    const round = Math.ceil(userHistoryPromises.length / CCU);
    for (let i = 0; i < round; i++) {
      await Promise.all(userHistoryPromises.splice(0, CCU))
      await Promise.all(promises.splice(0, CCU))
    }
    return { success: true };
  }

  async reserveOffDayForUser(userUpdate: UserIdentity, payload: ReserveOffDayDto) {
    const { backupData, expiresDate, listUserReserve, typeReserveOffDay } = payload;
    const users = await this.userRepository.find({ where: { isActive: true } });
    let mapUser = new Map();
    for (const user of users) {
      mapUser.set(`${user?.id}`, user);
    }
    const expiresAt = new Date(expiresDate);
    const userHistoryPromises = [];
    const promises = [];
    if (backupData?.id) {
      const backup = await this.backupOffDayRepository.findOne({ where: { id: backupData.id } })
      const userHistories = await this.userHistoryRepository.find({
        where: {
          type: UserHistoryTypes.RESET_USER_OFF_DAY_OFF_OT_DAY,
          createdAt: Between(backup?.startAt, backup?.endAt),
          userId: In(listUserReserve)
        }
      })
      for (const userHistory of userHistories) {
        const data = JSON.parse(userHistory?.data);
        const { offDays, offOtDays } = data;
        if (data && mapUser.get(userHistory?.userId)) {
          const reserveOffDays = ([TypeReserveOffDay.ALL.toString(), TypeReserveOffDay.OFF_DAY.toString()].includes(typeReserveOffDay)) ? offDays : 0;
          const reserveOffOtDays = ([TypeReserveOffDay.ALL.toString(), TypeReserveOffDay.OFF_OT_DAY.toString()].includes(typeReserveOffDay)) ? offOtDays : 0;
          promises.push(this.userRepository.update(userHistory.userId, { reserveOffDays, reserveOffOtDays, expiresAt }))
        }
      }
    } else {
      for (const userReserveId of listUserReserve) {
        if (mapUser.get(userReserveId)) {
          promises.push(this.userRepository.update(userReserveId, { expiresAt }));
        }
      }
    }
    const CCU = 10;
    const round = Math.ceil(promises.length / CCU);
    for (let i = 0; i < round; i++) {
      await Promise.all(promises.splice(0, CCU))
    }
    return { success: true };
  }

  async plusOffDayForUser(userUpdate: UserIdentity) {
    const currentDate = sub(new Date(), { months: 1 });
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate);
    const listContract = await this.contractService.find();
    const listContractNotCTVOrHDTV = listContract.filter(v => v?.code !== UserContract.CTV && v?.code !== UserContract.HDTV).map(({ id }) => id);
    const requests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThanOrEqual(endDate),
        status: RequestStatuses.APPROVED,
        type: RequestTypes.LEAVE,
      },
      relations: ['reason', 'project']
    });
    const users: UserEntity[] = await this.userRepository.find({ where: { isActive: true, contractId: In(listContractNotCTVOrHDTV) } });
    const leaveUnpaidReason = [
      ReasonLeaveCodes.WITHOUT_PAY_LEAVE.toString(),
      ReasonLeaveCodes.SICK_LEAVE,
      ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE,
      ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE,
      ReasonLeaveCodes.MATERNITY_LEAVE,
    ]
    const userHistoryPromises = []
    const promises = [];
    const raws = users.map((user) => {
      const { id, username } = user;
      let totalLeave = 0;
      requests.filter(request => user?.id == request?.userId && leaveUnpaidReason.includes(request?.reason?.code)).forEach(leave => { totalLeave += leave?.days });
      const increaseDays = (totalLeave > MORE_THAN_HALF_WORK) ? user?.offDays : user?.offDays + 1;
      const data = { ...user, idUserUpdate: userUpdate?.sub }
      userHistoryPromises.push(this.saveDataUserHistory(user, userUpdate, UserHistoryTypes.PLUS_OFF_DAYS))
      promises.push(this.userRepository.save({ id, offDays: increaseDays }))
    });
    const CCU = 10;
    const round = Math.ceil(userHistoryPromises.length / CCU);
    for (let i = 0; i < round; i++) {
      await Promise.all(userHistoryPromises.splice(0, CCU))
      await Promise.all(promises.splice(0, CCU))
    }
    return { success: true };
  }

  async updateFirstLogin(id: string) {
    const currenUser = await this.userRepository.findOne({ where: { id } });
    return this.userRepository.update(currenUser?.id, { isFirstLogin: false });
  }

  _isAlertContractExpiration(contract: ContractHistoryEntity, date: Date) {
    if (contract?.endAt) {
      const days = differenceInDays(contract.endAt, date) + 1;
      return (days < 15) ? true : false;
    }
    return false;
  }

  async alertDateContract() {
    const currentDate = new Date();
    const users = await this.userRepository.find({ where: { isActive: true } });
    const contracts = await this.contractHistoryRepository.find({ where: { isActive: true } });
    const listAlert: { id: string, username: string, alert: string }[] = [];
    for (const user of users) {
      const id = user?.id;
      const userContracts = contracts.filter(contract => contract?.userId === user?.id);
      if (userContracts && userContracts.length > 0) {
        userContracts.sort((c1, c2) => c2?.startAt.getTime() - c1?.startAt?.getTime());
        const isAlert = this._isAlertContractExpiration(userContracts[0], currentDate);
        if (isAlert) {
          listAlert.push({ id, username: user?.username, alert: "Ngày hết hạn hợp đồng : " + format(userContracts[0]?.endAt, "dd/MM/yyyy") });
        }
      }
      if (userContracts && userContracts.length === 0 && !user?.contractId && (!IgnoreAccount.includes(user?.username))) {
        listAlert.push({ id, username: user?.username, alert: "Chưa có hợp đồng" });
      }
    }
    return listAlert;
  }

  async fetchDaysByUserIds(id: string, date: string): Promise<UserDaysRes> {
    const INIT_VALUE = 0;
    const now = date ? new Date(date) : new Date();
    const startDate = startOfMonth(now);
    const endDate = endOfMonth(now);
    const rows = [];
    const holidayInMonth = [];
    const numberOfDay = differenceInDays(endDate, startDate) + 1;
    const userNow = await this.repo.findOne({ where: { id: id }, relations: ['userProjects'] });
    const contractHistory = await this.contractHistoryRepository.find();
    const departments = await this.departmentRepository.find();
    const allocations = await this._getAllocationInMonth(startDate, endDate);
    const holidays = await this.ConfigHolidayRepository.find();
    const department = departments.find((department) => userNow?.departmentId === department?.id)?.code;
    const contractHistoryUser = contractHistory.filter(item => item?.username === userNow?.username);
    const timeKeepings = await this.timekeepingRepository.find({
      where: {
        userId: userNow.id,
        inAt: MoreThanOrEqual(startDate),
        outAt: LessThanOrEqual(endDate),
      }
    })
    const _newRow = (account: string, project: string, department: string, type: string, work: number) => ({ account, project, department, type, work });

    for (let i = 1; i <= numberOfDay; i++) {
      const currentDay = new Date(now?.getFullYear(), now?.getMonth(), i, 7, 0, 0);
      const sameDay = holidayInMonth.some(holiday => { return this.__isSameDay(holiday, currentDay) });

      if (this._checkHoliday(holidays, currentDay) && !sameDay) {
        holidayInMonth.push(currentDay);
      }
    }

    /*calculate working days in each project */
    userNow && userNow?.userProjects && userNow?.userProjects.length > 0 && userNow?.userProjects.forEach(userProject => {
      const allocationInProjects = allocations.filter(allocation => allocation?.userId == userProject?.userId && allocation?.projectId == userProject?.projectId);
      let totalActualWorkDay1 = 0, totalActualWorkDay2 = 0, totalActualWorkDay3 = 0;

      allocationInProjects.forEach(allocationInProject => {
        for (let i = 1; i <= numberOfDay; i++) {
          const currentDay = new Date(now?.getFullYear(), now?.getMonth(), i, 7, 0, 0);
          const isSatOrSunday = currentDay?.getDay() == 0 || currentDay?.getDay() == 6;
          const isAllocationInDay = currentDay?.getTime() >= new Date(allocationInProject?.startAt)?.getTime() && currentDay?.getTime() <= new Date(allocationInProject?.endAt)?.getTime();
          const isHoliday = this._checkHoliday(holidays, currentDay);

          if (!isSatOrSunday && isAllocationInDay) {
            contractHistoryUser.forEach(v => {
              let endAt = v?.endAt ? v?.endAt?.getTime() : endDate.getTime();
              const inContract = isBefore(currentDay?.getTime(), endAt) && isBefore(v?.startAt?.getTime(), currentDay?.getTime());
              if (v?.status === StatusContract.COLLABORATORS && inContract && !isHoliday) {
                totalActualWorkDay1 += allocationInProject?.effort;
              } else if (v?.status === StatusContract.PROBATIONARY_STAFF && inContract && !isHoliday) {
                totalActualWorkDay2 += allocationInProject?.effort;
              } else if (v?.status === StatusContract.OFFICIAL_STAFF && inContract && !isHoliday) {
                totalActualWorkDay3 += allocationInProject?.effort;
              }
            });
          }
        }
      });

      if (totalActualWorkDay1 > 0 && allocationInProjects.length > 0) {
        rows.push(_newRow(userNow?.username, allocationInProjects[0]?.project?.code, department, 'CON', totalActualWorkDay1,));
      }
      if (totalActualWorkDay2 > 0 && allocationInProjects.length > 0) {
        rows.push(_newRow(userNow?.username, allocationInProjects[0]?.project?.code, department, 'PRO', totalActualWorkDay2,));
      }
      if (totalActualWorkDay3 > 0 && allocationInProjects.length > 0) {
        rows.push(_newRow(userNow?.username, allocationInProjects[0]?.project?.code, department, 'EMP', totalActualWorkDay3));
      }
    });

    const otRequests = await this.requestService.find({
      where: {
        userId: id,
        startAt: MoreThanOrEqual(startOfMonth(now)),
        endAt: LessThanOrEqual(endOfMonth(now)),
        type: RequestTypes.OT,
        status: RequestStatuses.APPROVED,
      },
    });
    const leaveRequests = await this.requestService.find({
      where: {
        userId: id,
        startAt: MoreThanOrEqual(startOfMonth(now)),
        endAt: LessThanOrEqual(endOfMonth(now)),
        type: RequestTypes.LEAVE,
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });
    const leaveUnpaid = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code === ReasonLeaveCodes.WITHOUT_PAY_LEAVE
      || leaveRequest?.reason?.code === ReasonLeaveCodes.SICK_LEAVE
      || leaveRequest?.reason?.code === ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE
      || leaveRequest?.reason?.code === ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE
      || leaveRequest?.reason?.code === ReasonLeaveCodes.MATERNITY_LEAVE
    );
    const workDays = differenceInBusinessDays(addDays(endOfMonth(now), 1), startOfMonth(now)) - holidayInMonth.length;
    const normalDays = (new Date().getMonth() === now.getMonth()) ? differenceInBusinessDays(addDays(now, 1), startOfMonth(now))
      : differenceInBusinessDays(addDays(endOfMonth(now), 1), startOfMonth(now));
    const reducerOt = (accumulator: number, item: RequestEntity) => {
      return accumulator + item['days'];
    };
    const otDays = otRequests.reduce(reducerOt, INIT_VALUE);
    const reducerLeave = (accumulator: number, item: RequestEntity) => {
      return accumulator + item['days'];
    };
    const leaveDays = leaveUnpaid.reduce(reducerLeave, INIT_VALUE);
    const reducerWorkDay = (accumulator: number, item: any) => {
      return accumulator + item['work'];
    };
    const workDayOfUserCurrents = rows.reduce(reducerWorkDay, INIT_VALUE);
    const actualDays = workDayOfUserCurrents - leaveDays + otDays;
    const totalOtHours = otRequests.reduce((sum, item) => {
      return sum + item['hours'];
    }, INIT_VALUE)
    const totalWorkHours = (this.__totalWorkHours(timeKeepings) / 3600000);
    return { otDays, workDays, normalDays, actualDays, totalOtHours, totalWorkHours };
  }

  async fetchOffDaysByUserIds(id: string, date: string) {
    const now = date ? new Date(date) : new Date();
    const INIT_VALUE = 0;
    let countLeaveRequest: { type?: string, title?: string, total?: number }[] = [];
    const userQuery = await this.repo.findOne({ where: { id: id } });
    const leaveRequests = await this.requestService.find({
      where: {
        userId: id,
        startAt: MoreThanOrEqual(startOfMonth(now)),
        endAt: LessThanOrEqual(endOfMonth(now)),
        type: RequestTypes.LEAVE,
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason']
    });
    const userTimekeepings = await this.timekeepingRepository.find({ where: { userId: id } })
    const listTimekeeping = userTimekeepings.filter(v => {
      const currentDate = v?.inAt ?? v?.outAt;
      return isBefore(new Date(currentDate), endOfMonth(now)) && isAfter(new Date(currentDate), startOfMonth(now));
    })
    const holidays = await this.ConfigHolidayRepository.find();
    const leaveUnpaids = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code === ReasonLeaveCodes.WITHOUT_PAY_LEAVE ||
      leaveRequest?.reason?.code === ReasonLeaveCodes.SICK_LEAVE ||
      leaveRequest?.reason?.code === ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE ||
      leaveRequest?.reason?.code === ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE ||
      leaveRequest?.reason?.code === ReasonLeaveCodes.MATERNITY_LEAVE
    );
    const leavePaids = leaveRequests.filter(leaveRequest => leaveRequest?.reason?.code !== ReasonLeaveCodes.WITHOUT_PAY_LEAVE &&
      leaveRequest?.reason?.code !== ReasonLeaveCodes.SICK_LEAVE &&
      leaveRequest?.reason?.code !== ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE &&
      leaveRequest?.reason?.code !== ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE &&
      leaveRequest?.reason?.code !== ReasonLeaveCodes.MATERNITY_LEAVE
    );
    const reducerLeaveUnpaid = (accumulator: number, item: RequestEntity) => {
      return accumulator + item['days'];
    };
    const offDaysInMonthUnpaid = leaveUnpaids.reduce(reducerLeaveUnpaid, INIT_VALUE);
    const reducerLeavePaid = (accumulator: number, item: RequestEntity) => {
      return accumulator + item['days'];
    };
    const offDaysInMonthPaid = leavePaids.reduce(reducerLeavePaid, INIT_VALUE);
    const errorByUser = userQuery?.flexibleTime ? [] : listTimekeeping;
    const lateError = this.__getErrorTimekeeping(errorByUser, userQuery, holidays)?.lateError;
    const soonError = this.__getErrorTimekeeping(errorByUser, userQuery, holidays)?.soonError;
    const notOnTimes = lateError.length;
    const offOTDays = userQuery?.offOtDays;
    const remainingDays = userQuery?.offDays;
    const reserveOffDays = userQuery?.reserveOffDays;
    const reserveOffOtDays = userQuery?.reserveOffOtDays;
    const soon = soonError.length;
    const listError = lateError.concat(soonError);
    for (const leave of leaveRequests) {
      if (countLeaveRequest.find(v => v?.type === leave?.reason?.code)?.total) {
        countLeaveRequest.find(v => v?.type === leave?.reason?.code).total += leave?.days;
      } else {
        countLeaveRequest.push({ type: leave?.reason?.code, title: leave?.reason?.title, total: leave?.days });
      }
    }
    const totalOffDays = (offDaysInMonthPaid + offDaysInMonthUnpaid) ?? 0;
    return { offOTDays, notOnTimes, remainingDays, offDaysInMonthPaid, offDaysInMonthUnpaid, soon, listError, reserveOffDays, reserveOffOtDays, countLeaveRequest, totalOffDays };
  }

  async getDashboardProjects(user: UserIdentity, params: any) {
    const userProjects = await this.userProjectRepository.find({ where: { userId: user?.sub } });
    const mapIdUserProject = userProjects.map(item => { return item?.projectId });
    const valueFilter: any = {};
    if (!checkUserRole(user, [RolePerms.GET_ALL_PROJECTS])) {
      valueFilter.id = In(mapIdUserProject);
    }
    if (params.title) {
      valueFilter.title = Like(`%${params.title}%`);
    }
    if (params.code) {
      valueFilter.code = Like(`%${params.code}%`);
    }
    if (params.status) {
      valueFilter.status = params.status;
    }
    const [projects, requests, contractHistories, allocations, holidays] = await Promise.all([
      this.projectRepository.find({ where: valueFilter }),
      this.requestRepository.find({ where: { status: RequestStatuses.APPROVED } }),
      this.contractHistoryRepository.find(),
      this.allocationRepository.find(),
      this.ConfigHolidayRepository.find()
    ])
    const currentDate = new Date();
    const startCurrrentMonth = startOfMonth(currentDate);
    const res = projects.map(project => {
      const { id, title, code, status, billableEffort } = project;
      const hourOtInMonth = requests.reduce((sum, item) => {
        let hourOt = 0;
        if (item?.projectId === project?.id && new Date(item?.startAt).getTime() <= currentDate?.getTime() && new Date(item?.endAt).getTime() <= startCurrrentMonth?.getTime()) {
          hourOt = item?.hours;
        }
        return sum + hourOt;
      }, 0)
      const totalEffort = this.__getTotalEffortInProject(project, allocations, holidays, project?.startAt, endOfDay(currentDate));
      const effortInMonth = this.__getTotalEffortInProject(project, allocations, holidays, startCurrrentMonth, endOfDay(currentDate));
      return { id, title, code, status, billableEffort, hourOtInMonth, totalEffort, effortInMonth };
    })
    return {
      total: res.length,
      data: res
    }
  }

  __getTotalEffortInProject(project: ProjectEntity, allocations: AllocationEntity[], holidays: ConfigHolidayEntity[], startAt: Date, endAt: Date) {
    const allocationInProjects = allocations.filter(allocation => allocation?.projectId === project?.id && new Date(allocation?.startAt)?.getTime() <= new Date(endAt)?.getTime() && new Date(allocation?.endAt)?.getTime() >= new Date(startAt)?.getTime());
    const totalEffort = allocationInProjects.reduce((sum, item) => {
      let effort = 0;
      let currentDate = new Date(startAt); currentDate.setHours(7);
      const startDate = new Date(startAt);
      const endDate = new Date(endAt);
      while (startDate <= currentDate && currentDate <= endDate) {
        const isSatOrSunday = currentDate?.getDay() == 0 || currentDate?.getDay() == 6;
        const isAllocationInDay = currentDate?.getTime() >= new Date(item?.startAt)?.getTime() && currentDate?.getTime() <= new Date(item?.endAt)?.getTime();
        const isHoliday = this._checkHoliday(holidays, currentDate);
        if (isAllocationInDay && !isSatOrSunday && !isHoliday) effort += item?.effort;
        currentDate = add(currentDate, { days: 1 });
      }
      return sum + effort;
    }, 0)
    return totalEffort;
  }


  getUsersByIds(ids: string[]) {
    return this.userRepository
      .createQueryBuilder("user")
      .where("user.id IN(:...ids)", { ids: ids })
      .getMany();;
  }

  //update date banAt for users who have quit one's job without banAt
  async updateBanAtOfAllUser() {
    const users = await this.repo?.find({ where: { isActive: false, banAt: null }, relations: ['contractHistory'] });
    const defaultBanAt = endOfYear(new Date('2022'))
    for (const user of users) {
      const dataUpdate = await this.repo?.update(user.id, { banAt: defaultBanAt });
      if (dataUpdate) {
        await this.updateContractAfterBanned(user?.contractHistory, defaultBanAt)
      }
    }
    return defaultBanAt;
  }
  async employeeReportsByCompany(companyId: string, payload: UserReportRes) {
    const filterValue: any = {
      companyId: companyId,
    }

    if (payload?.department !== 'all') {
      filterValue.id = payload.department
    }
    const users = await this.repo.find({ where: { department: filterValue }, relations: ['department', 'contractHistory'] });
    const currentDay = startOfYear(new Date(payload?.period || ''))
    const res: any[] = [];
    for (let month = 0; month <= 11; month++) {
      currentDay.setMonth(month);
      const date = format(currentDay, 'MM-yyyy');
      let onboard = 0;
      let leave = 0;
      let count = 0;
      let noContractData = 0;
      let male = 0;
      let female = 0;
      const startDateInMonth = startOfMonth(currentDay);
      const endDateInMonth = endOfMonth(currentDay);

      for (const user of users) {
        const isBanAtInMonth = new Date(user?.banAt).getTime() >= startDateInMonth?.getTime() && new Date(user?.banAt).getTime() <= endDateInMonth?.getTime()
        if (user?.banAt && isBanAtInMonth) {
          leave++;
        }
        const contracts = user?.contractHistory?.sort((contractHistory1, contractHistory2) => {
          return contractHistory1?.startAt?.getTime() - contractHistory2?.startAt?.getTime()
        })
        const firstContract = contracts?.[0];
        const isOnboard = firstContract?.isActive &&
          (firstContract?.startAt?.getTime() >= startDateInMonth?.getTime() && firstContract?.startAt?.getTime() <= endDateInMonth?.getTime());
        if (isOnboard) {
          onboard++
        }

        const isHasContracts = contracts?.some(contractHistory => {
          return contractHistory?.isActive &&
            contractHistory?.startAt?.getTime() <= endDateInMonth?.getTime() &&
            (contractHistory?.endAt == null || contractHistory?.endAt?.getTime() >= startDateInMonth?.getTime());
        })
        if (isHasContracts) {
          count++;
        }

        if (
          !isHasContracts &&
          (!firstContract || firstContract?.startAt?.getTime() <= endDateInMonth?.getTime()) &&
          (user?.isActive || (user?.banAt && new Date(user?.banAt).getTime() >= startDateInMonth?.getTime()))
        ) {
          noContractData++;
        }

        if (isHasContracts && user.gender === UserGender.Male) {
          male++;
        } else if (isHasContracts && user.gender === UserGender.Female) {
          female++;
        }

      }
      res.push({ date, onboard, leave, count, noContractData, male, female })
    }
    return res;
  }

  async getTurnOverRateUserReport() {
    const listUser = await this.userRepository.find({ relations: ['department', 'contractHistory'] });
    const users = listUser.filter(user => !IgnoreAccount.includes(user?.username));
    const startYear = 2023;
    const currentDay = startOfMonth(new Date());
    const dataTurnOverRateByMonth = [];
    const dataTurnOverRateByYear = [];
    let listTimeRangeMonth: { startAt: Date, endAt: Date }[] = [];
    let listTimeRangeYear: { startAt: Date, endAt: Date }[] = [];
    // report by month
    for (let month = 0; month <= currentDay.getMonth(); month++) {
      const dateCheck = new Date(currentDay); dateCheck.setMonth(month);
      const date = format(dateCheck, 'MM-yyyy');
      const startAt = startOfMonth(dateCheck);
      const endAt = endOfMonth(dateCheck);
      listTimeRangeMonth.push({ startAt, endAt })
      const { rate, sumLeaveUser, sumUser } = this.__getTurnOverRateInTimeRange(listTimeRangeMonth, users);
      dataTurnOverRateByMonth.push({ date, rate, sumLeaveUser, sumUser });
    }

    //report by year
    for (let year = startYear; year <= currentDay.getFullYear(); year++) {
      const dateCheck = new Date(currentDay); dateCheck.setFullYear(year);
      const date = format(dateCheck, 'yyyy');
      const startAt = startOfYear(dateCheck);
      const endAt = endOfYear(dateCheck);
      listTimeRangeYear.push({ startAt, endAt });
      const { rate, sumLeaveUser, sumUser } = this.__getTurnOverRateInTimeRange(listTimeRangeYear, users);
      dataTurnOverRateByYear.push({ date, rate, sumLeaveUser, sumUser });
    }
    return { dataTurnOverRateByMonth, dataTurnOverRateByYear }
  }

  async getUserInDepartmentReport() {
    const listDepartment = await this.departmentRepository.find();
    const listUser = await this.userRepository.find({ relations: ['department', 'contractHistory'] });
    const data: any[] = [];
    const currentDate = new Date();
    const startAt = startOfMonth(currentDate);
    const endAt = endOfDay(currentDate);
    const departments = listDepartment.filter(department => !IgnoreDepartment.includes(department?.code));
    const users = listUser.filter(user => !IgnoreAccount.includes(user?.username) && departments.find(d => d?.code === user?.department?.code));
    const listCurrentUser = this.__getUserReportByTimeRange(startAt, endAt, users).listCurrentUser ?? [];
    for (const department of departments) {
      const isExist = data.find(v => v?.department === department?.code);
      if (!isExist) {
        const count = listCurrentUser.filter(user =>  user?.department?.code === department?.code)?.length ?? 0;
        const rate = parseFloat(((count / listCurrentUser?.length) * 100).toFixed(2));
        data.push({ department: department?.code, count, rate });
      }
    }
    return data;
  }

  async getUserTurnOverReport() {
    const listUser = await this.userRepository.find({ relations: ['department', 'contractHistory'] });
    const listDepartment = await this.departmentRepository.find();
    const departments = listDepartment.filter(department => !IgnoreDepartment.includes(department?.code));
    const users = listUser.filter(user => !IgnoreAccount.includes(user?.username) && departments.find(d => d?.code === user?.department?.code));
    const startYear = 2023;
    const currentDay = startOfMonth(new Date());
    const dataUserByMonth = [];
    const dataUserByYear = [];
    // report by month
    for (let month = 0; month <= currentDay.getMonth(); month++) {
      const dateCheck = new Date(currentDay); dateCheck.setMonth(month);
      const date = format(dateCheck, 'MM-yyyy');
      const startAt = startOfMonth(dateCheck);
      const endAt = month === currentDay?.getMonth() ? endOfDay(new Date()) : endOfMonth(dateCheck);
      const { onboard, leave, count } = this.__getUserReportByTimeRange(startAt, endAt, users);
      dataUserByMonth.push({ date, onboard, leave, count });
    }

    //report by year
    for (let year = startYear; year <= currentDay.getFullYear(); year++) {
      const dateCheck = new Date(currentDay); dateCheck.setFullYear(year);
      const date = format(dateCheck, 'yyyy');
      const startAt = startOfYear(dateCheck);
      const endAt = year === currentDay?.getFullYear() ? endOfDay(new Date()) : endOfYear(dateCheck);
      const { onboard, leave, count } = this.__getUserReportByTimeRange(startAt, endAt, users);
      dataUserByYear.push({ date, onboard, leave, count });
    }

    return { dataUserByMonth, dataUserByYear };
  }

  __getTurnOverRateInTimeRange(listTimeRange: { startAt: Date, endAt: Date }[], users: UserEntity[]) {
    let sumLeaveUser = 0;
    let sumUser = 0;
    for (const timeRange of listTimeRange) {
      const { startAt, endAt } = timeRange;
      const { leave, count } = this.__getUserReportByTimeRange(startAt, endAt, users);
      sumLeaveUser += leave;
      sumUser += count;
    }
    const rate = parseFloat(((sumLeaveUser / (sumUser / listTimeRange.length)) * 100).toFixed(2));
    return { rate, sumLeaveUser, sumUser };
  }

  __getUserReportByTimeRange(startAt: Date, endAt: Date, users: UserEntity[]) {
    let count = 0;
    let onboard = 0;
    let leave = 0;
    let listCurrentUser = [];
    for (const user of users) {
      let isInLeaveUser = false;
      const contracts = user?.contractHistory?.sort((contractHistory1, contractHistory2) => {
        return contractHistory1?.startAt?.getTime() - contractHistory2?.startAt?.getTime()
      })
      const activeContract = contracts.filter(v => v?.isActive);
      const lastContract = activeContract?.[activeContract.length -1];
      const isLeaveAtMonth = lastContract?.isActive && 
        (lastContract?.endAt && lastContract?.endAt.getTime() >= startAt?.getTime() &&  lastContract?.endAt?.getTime() < endAt?.getTime());
      if(!user?.isActive && isLeaveAtMonth){
        isInLeaveUser = true;
        leave++;
      }
      const firstContract = contracts?.[0];
      const isOnboard = firstContract?.isActive &&
        (firstContract?.startAt?.getTime() >= startAt?.getTime() && firstContract?.startAt?.getTime() <= endAt?.getTime());
      if (isOnboard) {
        onboard++;
      }
      const isHasContracts = contracts?.some(contractHistory => {
        return contractHistory?.isActive &&
          contractHistory?.startAt?.getTime() <= endAt?.getTime() &&
          (contractHistory?.endAt == null || endOfDay(contractHistory?.endAt)?.getTime() >= endAt?.getTime());
      })
      if (isHasContracts && !isInLeaveUser) {
        count++;
        listCurrentUser.push(user);
      }
    }
    return { count, onboard, leave, listCurrentUser }
  }

  async getUserContract(params: any) {
    const users = await this.repo.find({ where: { isActive: true }, relations: ['contractHistory'] })
    const contracts = await this.contractService.find();
    let mapContract = new Map();
    for (const contract of contracts) {
      mapContract.set(`${contract?.id}`, contract);
    }
    let data = [];
    const listUserContract = users.map(user => {
      const currentContract: any = this.__getCurrentContract(user?.contractHistory, mapContract);
      if ((currentContract && currentContract?.id) &&
        (
          ((!params?.codeContract) || (currentContract?.contract?.code.includes(params.codeContract))) &&
          ((!params?.nameContract) || (currentContract?.contract?.name.toLocaleLowerCase().trim().includes(params.nameContract.toLocaleLowerCase().trim()))) &&
          ((!params?.endAtContract) || (startOfDay(new Date(currentContract.endAt)).getTime() <= startOfDay(new Date(params?.endAtContract)).getTime())) &&
          ((!params?.fullname) || user.fullname.toLocaleLowerCase().includes(params?.fullname.toLocaleLowerCase()))
        )) {
        data.push({ ...user, currentContract });
      }
      return { ...user, currentContract }
    })
    data.sort((a, b) => new Date(a?.currentContract?.endAt)?.getTime() - new Date(b?.currentContract?.endAt)?.getTime())
    return { data };
  }

  async updateUserWorkingHours(user: UserEntity, payload: any) {
    const { startWorkingHour, endWorkingHour } = payload;
    const userWorkingHour = await this.userWorkingHourRepository.findOne({ where: { userId: user?.id } })
    if (userWorkingHour) {
      await this.userWorkingHourRepository.update(userWorkingHour.id, { startWorkingHour, endWorkingHour })
    } else {
      await this.userWorkingHourRepository.save({ userId: user?.id, startWorkingHour, endWorkingHour })
    }
  }

  __getCurrentContract(contracts: ContractHistoryEntity[], mapContract: any) {
    const date = new Date();
    let res = {};
    const currentContract = contracts.find(v => v?.isActive
      && new Date(v?.startAt).getTime() < date.getTime()
      && ((!v?.endAt) || (new Date(v?.endAt).getTime() > date.getTime()))
    );
    if (currentContract) {
      const contract = mapContract.get(currentContract?.contractId)
      res = { ...currentContract, contract }
    }
    return res;
  }
  __totalWorkHours(timeKeepings: TimeKeepingEntity[]) {
    let totalWorkHours = 0;
    for (const timeKeeping of timeKeepings) {
      if (timeKeeping?.inAt && timeKeeping?.outAt) {
        const inAt = new Date(timeKeeping.inAt);
        const outAt = new Date(timeKeeping.outAt);
        const lunchStart = new Date(timeKeeping.inAt); lunchStart.setHours(12); lunchStart.setMinutes(0); lunchStart.setSeconds(0);
        const lunchEnd = new Date(timeKeeping.inAt); lunchEnd.setHours(13); lunchEnd.setMinutes(0); lunchEnd.setSeconds(0);
        const lunchTime = (inAt.getTime() < lunchStart.getTime() && outAt.getTime() > lunchEnd.getTime()) ? DefaultLunchTime : 0;
        const startAt = (inAt.getTime() > lunchStart.getTime() && inAt.getTime() < lunchEnd.getTime()) ? lunchEnd : inAt;
        const endAt = (outAt.getTime() > lunchStart.getTime() && outAt.getTime() < lunchEnd.getTime()) ? lunchStart : outAt;
        const workTime = (endAt.getTime() > startAt.getTime()) ? endAt.getTime() - startAt.getTime() - lunchTime * 3600000 : 0;
        totalWorkHours += workTime;
      }
    }
    return totalWorkHours;
  }

  async warningUpdateInfo() {
    const users = await this.repo.find({ where: { isActive: true }, order: { username: 'ASC' } });
    return users?.reduce((total, user) => {
      const userInfo: UserInformation = JSON.parse(user.userInformation || "{}") as UserInformation

      let emptyProperties: string[] = [];
      const { id, username } = user;
      for (const key of UserInfoProperties) {
        if (!userInfo[key]) {
          if (key === "family" && userInfo?.maritalStatus === UserMaritalStatus.SINGLE) {
            continue;
          }
          emptyProperties.push(key);
        }
      }
      if (emptyProperties.length) {
        total.push({ id, username, emptyProperties })
      }
      return total
    }, [])
  }

  async importLeverUser(userIdentity: UserIdentity, file: Express.Multer.File) {
    const fileExt = path.extname(file.originalname);
    if (!['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype) || fileExt !== '.xlsx') {
      return false;
    }
    const CCU = 10;
    let XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    const data = XLSX.utils.sheet_to_json(ws, {
      header: 1,
      raw: false,
      dateNF: 'yyyy-mm-dd',
    });
    const users = await this.repo.find({ withDeleted: true });
    let mapManager = new Map();
    for (const user of users) {
      mapManager.set(`${user?.username?.toLocaleLowerCase()}`, user?.username);
    }
    let promises = [];
    for (const item of data) {
      if (!(item[0] === 'Account')) 
      {
        const user: CreateUserDto = new CreateUserDto();
        let userUpdate: UserEntity;
        let isHadUsername = false;
        for (const itemUser of users) {
          if (itemUser?.username?.toLocaleLowerCase() === item[0]?.toLocaleLowerCase()) {
            isHadUsername = true;
            userUpdate = itemUser;
            break;
          }
        }
        user.standard = item[1]?.trim() ?? '';
        if (isHadUsername && userUpdate) promises.push(this.repo.update(userUpdate.id, user));
      }
    }

    const totalBatch = Math.ceil(promises.length / CCU)
    for (let i = 0; i < totalBatch; i++) {
      const batch = promises.splice(0, CCU)
      await Promise.all(batch)
    }

  }
   //fig username to lower case;
   async figUsername() {
    const users = await this.repo.find();
    const updateUser = users.map(user => ({ ...user, username: user?.username?.toLowerCase() }));
    await this.repo.save(updateUser);
    return "success";
  }
}
