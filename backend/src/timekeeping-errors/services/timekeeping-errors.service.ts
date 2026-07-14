import { Injectable } from '@nestjs/common';
import { Between, Equal, In, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { TimekeepingErrorEntity } from '@/entities/timekeeping-error.entity';
import { DATE_CLOSE_TIMEKEEPING, DATE_CLOSE_UPDATE_REASON_TIMEKEEPING, LIST_REQUEST_ERROR_TIMEKEEPING, ListReasonLeaderConfirm, ListTimekeepingErrorPartialDay, TimekeepingError, TimekeepingErrorReason, TimekeepingErrorStatus, TypeUserTimekeepingError } from '@Constant/timekeeping-error';
import { endOfMonth, startOfMonth, isBefore, getMonth, getYear, format, getDate, getHours, getMinutes, getDay, endOfDay, startOfDay, add, isAfter } from 'date-fns';
import { DayOfWeek, EffortDefault } from '@Constant/allocation';
import { AFTER_TEN_AM, BEFORE_FIFTEEN_THIRDTY_PM, LEAVE_FULL_DAY, LEAVE_HALF_DAY, LUNCH_BREAK, RequestPartialTypes, RequestStatuses, RequestTimeKeepingTypes, RequestTypes } from '@Constant/request';
import { RequestEntity } from '@/entities/request.entity';
import { UserEntity } from '@/entities/user.entity';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { ErrorEntity } from '@/entities/error.entity';
import { CBadRequestException } from '@Common/exception';
import { ErrorMessages } from '@Constant/error';
import { UserIdentity } from '@Decorator/auth.decorator';
import { CreateRequestsTimeKeepingDto, MultipleTimekeepingErrorDto } from '../dto';
import { Workbook, Worksheet } from 'exceljs';
import e, { Response } from 'express';
import { AllocationEntity } from '@/entities/allocation.entity';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { ProjectEntity } from '@/entities/project.entity';
import { convertDateStartAtAndEndAt, isSameDay, isValidJson } from '@Common/util';
import { RoleInProject } from '@Constant/project';
import { ReasonEntity } from '@/entities/reason.entity';
import { ReasonTypeCodes } from '@Constant/reason-type';
import { SHEET_ERROR_TIMEKEEPING_COLUMNS } from '@Constant/excel';
import { checkUserRole } from '@Util/checkrole';
import { RolePerms } from '@Constant/role';
import { EmailTypes } from '@Constant/email';
import { EmailService } from '@/email/services/email.services';
import { DepartmentEntity } from '@/entities/department.entity';
import { InjectRedis, Redis } from '@nestjs-modules/ioredis';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { ContractEntity } from '@/entities/contract.entity';

const TIME_START_LEAVE_REQUEST_MORNING = 8;
const TIME_START_LEAVE_REQUEST_AFTERNOON = 13;
const START_HOURS_AT_DAY = 6;
const START_HOURS_AT_MORNING_WORK = 8;
const START_MINUTES_AT_MORNING_WORK = 45;
const END_HOURS_AT_MORNING_WORK = 12;
const START_HOURS_AT_AFTERNOON_WORK = 13;
const END_HOURS_AT_AFTERNOON_WORK = 17;
const END_MINUTES_AT_AFTERNOON_WORK = 30;
type UserTimekeepingError = {
  enroll?: number, username?: string, manager?: string, errors?: TimekeepingErrorEntity[]
}
@Injectable()
export class TimekeepingErrorService extends TypeOrmCrudService<TimekeepingErrorEntity> {

  constructor(
    @InjectRedis() private readonly redis: Redis,
    @InjectRepository(TimekeepingErrorEntity)
    private repository: Repository<TimekeepingErrorEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(RequestEntity)
    private requestRepository: Repository<RequestEntity>,
    @InjectRepository(ConfigHolidayEntity)
    private configHolidayRepository: Repository<ConfigHolidayEntity>,
    @InjectRepository(TimeKeepingEntity)
    private timeKeepingRepository: Repository<TimeKeepingEntity>,
    @InjectRepository(AllocationEntity)
    private allocateRepository: Repository<AllocationEntity>,
    @InjectRepository(UserProjectEntity)
    private userProjectRepository: Repository<UserProjectEntity>,
    @InjectRepository(ContractEntity)
    private contractRepository: Repository<ContractEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
    @InjectRepository(ReasonEntity)
    private reasonRepository: Repository<ReasonEntity>,
    @InjectRepository(ErrorEntity)
    private errorRepository: Repository<ErrorEntity>,
    private emailService: EmailService,
    @InjectRepository(DepartmentEntity)
    private departmentRepository: Repository<DepartmentEntity>,
    @InjectRepository(ContractHistoryEntity)
    private contractHistoryRepository: Repository<ContractHistoryEntity>,

  ) {
    super(repository);
  }

  async getListTimekeepingError(userIdentity: UserIdentity, params: any) {
    const currentDate = new Date(params?.time || '');
    const startAt = startOfMonth(currentDate);
    const endAt = endOfMonth(currentDate);
    const users = await this.userRepository.find({ select: ['id', 'username', 'manager', 'department','contractHistory'], relations: ['department','contractHistory'] });
    const requests = await this.requestRepository.find({ where: {
      type: RequestTypes.LEAVE,
      status: RequestStatuses.APPROVED,
      startAt: MoreThanOrEqual(startAt),
      endAt: LessThanOrEqual(endAt),
    } })
    const timekeepingErrors = await this.repository.find({ where: { time: Between(startAt, endAt) } });
    const listReasonLeaderConfirm = [
      TimekeepingErrorReason.LEADER_CONFIRM_FOR_WORK_REASON.toString(),
      TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT.toString(),
      TimekeepingErrorReason.WORK_REASON.toString(),
      TimekeepingErrorReason.ONSITE.toString(),
    ]
    let mapTimekeepingErrorPartialDay = new Map();
    for(const item of ListTimekeepingErrorPartialDay){
      mapTimekeepingErrorPartialDay.set(`${item.type}`,item.partialDay);
    }
    let mapUser = new Map();
    for (const user of users) {
      const userLeaveRequests = requests.filter(v => v?.userId === user?.id)
      mapUser.set(`${user?.id}`, {...user,userLeaveRequests});
    }
    const data = timekeepingErrors.reduce((res, item) => {
      const user = mapUser.get(item?.userId);
      const userLeaveRequests = user?.userLeaveRequests ?? [];
      const isTimekeepingInLeaveRequest = this._checkTimekeepingErrorInRequest(item,userLeaveRequests,mapTimekeepingErrorPartialDay);
      const checkRole = (checkUserRole(userIdentity, [RolePerms.GET_ALL_TIMEKEEPING_ERROR])
        || (checkUserRole(userIdentity, [RolePerms.GET_ALL_TIMEKEEPING_ERROR_UNDER_MY_MANAGEMENT]) && (item?.userId === userIdentity?.sub || (user?.manager === mapUser.get(userIdentity?.sub)?.username && item?.reason && listReasonLeaderConfirm.includes(item?.reason))))
        || item?.userId === userIdentity?.sub);
      if (user && checkRole && !isTimekeepingInLeaveRequest &&
        (!params?.username || user?.username?.toLocaleLowerCase().includes(params?.username?.toLocaleLowerCase())) &&
        (!params?.department || user?.department?.id === params?.department) &&
        (!params?.manager || (user?.manager?.toLocaleLowerCase() && user?.manager?.toLocaleLowerCase().includes(params?.manager.toLocaleLowerCase()))) &&
        (!params?.type || item?.type === params?.type) &&
        (!params?.leaderConfirm || item?.leaderConfirm === params?.leaderConfirm)) {
        return [...res, { ...item, user }];
      }
      return res;
    }, [])
    data.sort((a, b) => new Date(b?.updatedAt).getTime() - new Date(a?.updatedAt).getTime());
    return { data };
  }

  async updateReason(id: string, payload: any, user: UserIdentity) {
    const isAdminUpdate = checkUserRole(user, [RolePerms.UPDATE_REASON_ALL_TIMEKEEPING_ERROR]);
    const errorTimekeeping = await this.repository.findOne({ where: { id } });
    const requestTime = new Date();
    await this.blockAPIUpdateReasonErrorTimekeeping();
    await this.blockAPIErrorTimekeeping();
    let { leaderConfirm } = errorTimekeeping;
    if (!((errorTimekeeping && [TimekeepingErrorStatus.PENDING.toString(), TimekeepingErrorStatus.IGNORE.toString(),TimekeepingErrorStatus.RECORD.toString()].includes(leaderConfirm)) || isAdminUpdate)) {
      throw new CBadRequestException(ErrorMessages.INVALID_TIMEKEEPING_ERROR_STATUS);
    }
    if (!((user?.sub === errorTimekeeping.userId && checkUserRole(user, [RolePerms.UPDATE_REASON_TIMEKEEPING_ERROR_OF_ME])) || isAdminUpdate)) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_UPDATE_ERROR_TIMEKEEPING);
    }
    if (leaderConfirm !== TimekeepingErrorStatus.CONFIRM) {
      leaderConfirm = ListReasonLeaderConfirm.includes(payload?.reason) ? TimekeepingErrorStatus.PENDING : TimekeepingErrorStatus.RECORD;
    }
    return await this.repository.update(id, { reason: payload?.reason, leaderConfirm, content: payload?.content ,requestTime});
  }

  async adminUpdateManager(id: string, payload: any, user: UserIdentity) {
    const AccountAdmin = 'admin';
    const currentUser = await this.userRepository.findOne({ where: { id: user.sub } });
    const listUser = await this.userRepository.find();
    if (currentUser?.username !== AccountAdmin) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_UPDATE_ERROR_TIMEKEEPING);
    }
    let mapManager = new Map();
    for (const user of listUser) {
      mapManager.set(`${user?.username}`, user);
    }
    return await this.repository.update(id, { manager: payload?.manager, managerId: mapManager.get(payload?.manager)?.id });
  }

  async leaderConfirmErrorTimekeepingMultiple(user: UserIdentity, data: MultipleTimekeepingErrorDto) {
    await this.blockAPIErrorTimekeeping();
    const errorTimeKeepings = await this.repository.find();
    let mapErrorTimeKeepings = new Map();
    for (const errorTimeKeeping of errorTimeKeepings) {
      mapErrorTimeKeepings.set(`${errorTimeKeeping.id}`, errorTimeKeeping)
    }
    let promises = [];
    const CCU = 10;
    if (user && data && data?.listTimekeepingErrorId) {
      for (const item of data?.listTimekeepingErrorId) {
        const findErrorTimeKeeping = errorTimeKeepings.find(v => v?.id === item.id);
        if (findErrorTimeKeeping && !(findErrorTimeKeeping?.leaderConfirm !== TimekeepingErrorStatus.PENDING)) {
          promises.push(this.leaderConfirmErrorTimekeeping(item?.id, user));
        }
      }
    }
    const round = Math.ceil(promises.length / CCU);
    for (let i = 0; i < round; i++) {
      await Promise.all(promises.splice(0, CCU))
    }
    return true;
  }

  async leaderConfirmErrorTimekeeping(id: string, user: UserIdentity) {
    await this.blockAPIErrorTimekeeping();
    const errorTimekeeping = await this.repository.findOne({ where: { id } });
    const users = await this.userRepository.find({ select: ['id', 'username', 'manager'] });
    let mapUser = new Map();
    for (const user of users) {
      mapUser.set(`${user?.id}`, user);
    }
    const request = await this.repo.findOne(id);
    if (!errorTimekeeping || (errorTimekeeping?.leaderConfirm !== TimekeepingErrorStatus.PENDING)) {
      throw new CBadRequestException(ErrorMessages.INVALID_TIMEKEEPING_ERROR_STATUS);
    }
    if (!(errorTimekeeping?.reason && errorTimekeeping.reason.length > 0 )) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CONFIRM_TIMEKEEPING_ERROR_WITHOUT_REASON);
    }
    if (errorTimekeeping?.userId === user?.sub) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CONFIRM_HIS_OWN_TIMEKEEPING_ERROR);
    }
    if (!(mapUser?.get(errorTimekeeping?.userId)?.manager === mapUser?.get(user?.sub)?.username)) {
      throw new CBadRequestException(ErrorMessages.INVALID_TIMEKEEPING_ERROR_LEADER);
    }
    return this.repository.update(id, { leaderConfirm: TimekeepingErrorStatus.CONFIRM });  
  }

  async leaderRejectErrorTimekeeping(id: string, user: UserIdentity, payload: any) {
    await this.blockAPIErrorTimekeeping();
    const errorTimekeeping = await this.repository.findOne({ where: { id } });
    const users = await this.userRepository.find({ select: ['id', 'username', 'manager'] });
    let mapUser = new Map();
    for (const user of users) {
      mapUser.set(`${user?.id}`, user);
    }
    const request = await this.repo.findOne(id);
    if (!errorTimekeeping || (errorTimekeeping?.leaderConfirm !== TimekeepingErrorStatus.PENDING)) {
      throw new CBadRequestException(ErrorMessages.INVALID_TIMEKEEPING_ERROR_STATUS);
    }
    if (!(errorTimekeeping?.reason && errorTimekeeping.reason.length > 0)) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CONFIRM_TIMEKEEPING_ERROR_WITHOUT_REASON);
    }
    if (errorTimekeeping?.userId === user?.sub) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_REJECT_HIS_OWN_TIMEKEEPING_ERROR);
    }
    if (!(mapUser?.get(errorTimekeeping?.userId)?.manager === mapUser?.get(user?.sub)?.username)) {
      throw new CBadRequestException(ErrorMessages.INVALID_TIMEKEEPING_ERROR_LEADER);
    }
    return await this.repository.update(id, { leaderConfirm: TimekeepingErrorStatus.REJECTED ,adminNote:payload?.adminNote});
  }

  async updateErrorInMonth(paramDate: string) {
    const innitReason = '';
    const currentDate = paramDate ? new Date(paramDate) : new Date();
    const listUser = await this.userRepository.find({relations:['userWorkingHour']});
    const contractHistories = await this.contractHistoryRepository.find({where: {isActive: true}});
    const users = listUser.filter(user => user.isActive && !user?.flexibleTime );
    const requests = await this.requestRepository.find({ where: { type: RequestTypes.LEAVE, status: RequestStatuses.APPROVED } });
    const holidays = await this.configHolidayRepository.find();
    const _newItem = (username: string, type: string, time: Date, enroll: number, userId: string, manager: string, managerId: string, leaderConfirm: string, reason: string) => ({ username, type, time, enroll, userId, manager, managerId, leaderConfirm, reason });
    const data = [];
    const arrBusinessDate = [];
    const objAbsentTime: { username?: string, inAt?: Date, outAt?: Date, time?: Date, type?: string } = {};
    let userAbsents: typeof objAbsentTime[] = [];
    const userErrors: { companyId?: string, enroll?: number, username?: string, fullname?: string, email?: string, userId?: string, timeErrors?: { time?: Date, type?: string }[], manager?: string, absent?: typeof userAbsents }[] = [];
    const userTimekeepings: { times: [{ inAt: Date, outAt: Date }], enroll: number }[] = [];
    const startDate = startOfMonth(currentDate);
    const date = getDate(new Date());
    const month = getMonth(new Date()) + 1;
    const year = getYear(new Date());
    let endDate = endOfDay(new Date());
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
    const timekeepingErrors = await this.repository.find({
      where: {
        time: Between(startDate, endDate)
      }
    });
    let mapManager = new Map();
    for (const user of listUser) {
      mapManager.set(`${user?.username}`, user);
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
          userErrors.push({ timeErrors: [{ time: new Date(errors[i]?.time), type: errors[i].type }], username: user?.username, enroll: user?.enroll, fullname: user?.fullname, email: user?.email, userId: user?.id, manager: user?.manager, absent: [] })
        }
      }
    }

    for (const userAbsent of userAbsents) {
      const userError = userErrors.find(userErr => userErr?.username === userAbsent?.username);
      if (userError) {
        userErrors.find(userErr => userErr?.username === userAbsent?.username)?.absent.push(userAbsent);
      } else {
        const userErrorOnlyAbsent = users.find(userErr => userErr?.username === userAbsent?.username);
        userErrors.push({ timeErrors: [], username: userErrorOnlyAbsent?.username, enroll: userErrorOnlyAbsent?.enroll, fullname: userErrorOnlyAbsent?.fullname, email: userErrorOnlyAbsent?.email, userId: userErrorOnlyAbsent?.id, manager: userErrorOnlyAbsent?.manager, absent: [userAbsent] });
      }
    }

    for (const v of userErrors) {
      const listUserTimekeepingErrors = timekeepingErrors.filter(error => error?.username === v?.username && error?.enroll === v?.enroll);
      const listErrorOfUser = v?.timeErrors;
      const absentOfUsers = v?.absent;
      const absentUsers: { time: Date, error: string }[] = [];
      const user = users.find(user => user?.enroll === v?.enroll);
      const userContracts = contractHistories.filter(v => v?.userId === user?.id);
      const leaveRequestOfUsers = requests.filter(leave => leave?.userId === user?.id && getMonth(new Date(leave?.startAt)) + 1 === month && getYear(new Date(leave?.startAt)) === year);
      const lateAndSoons = [];
      const errAfter10Ams = [];
      const errBefore15h30pPms = [];
      const startTimekeepingError = this._getPeriodTimekeepingError(userContracts,startDate,endDate)?.startAt;
      const endTimekeepingError = this._getPeriodTimekeepingError(userContracts,startDate,endDate)?.endAt;

      absentOfUsers && absentOfUsers.length > 0 && absentOfUsers.map((absentOfUser, index) => {
        if (absentOfUser?.type === TimekeepingError.LATE && isBefore(new Date(absentOfUser?.inAt), endTimekeepingError) && isAfter(new Date(absentOfUser?.inAt),startTimekeepingError) ) {
          lateAndSoons.push({ time: absentOfUser?.inAt, type: TimekeepingError.LATE })
        }
        if (absentOfUser?.type === TimekeepingError.SOON && isBefore(new Date(absentOfUser?.outAt), endTimekeepingError) && isAfter(new Date(absentOfUser?.outAt),startTimekeepingError)) {
          lateAndSoons.push({ time: absentOfUser?.outAt, type: TimekeepingError.SOON })
        }
        if (absentOfUser?.type === TimekeepingError.NOT_CHECK_IN && isBefore(new Date(absentOfUser?.outAt), endTimekeepingError) && isAfter(new Date(absentOfUser?.outAt),startTimekeepingError)) {
          absentUsers.push({ time: absentOfUser?.outAt, error: TimekeepingError.NOT_CHECK_IN })
        }
        if (absentOfUser?.type === TimekeepingError.NOT_CHECK_OUT && isBefore(new Date(absentOfUser?.inAt), endTimekeepingError) && isAfter(new Date(absentOfUser?.inAt),startTimekeepingError)) {
          absentUsers.push({ time: absentOfUser?.inAt, error: TimekeepingError.NOT_CHECK_OUT })
        }
        if (absentOfUser?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && isBefore(new Date(absentOfUser?.time), endTimekeepingError) && isAfter(new Date(absentOfUser?.time),startTimekeepingError)) {
          absentUsers.push({ time: absentOfUser?.time, error: TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST })
        }
        if (absentOfUser?.type === TimekeepingError.LATE_10AM && errAfter10Ams.every(value => !isSameDay(new Date(value?.time), new Date(absentOfUser?.inAt))) && isBefore(new Date(absentOfUser?.inAt), endTimekeepingError) && isAfter(new Date(absentOfUser?.inAt),startTimekeepingError)) {
          errAfter10Ams.push({ time: absentOfUser?.inAt, type: TimekeepingError.LATE_10AM })
        }
        if (absentOfUser?.type === TimekeepingError.SOON_15H30 && errBefore15h30pPms.every(value => !isSameDay(new Date(value?.time), new Date(absentOfUser?.outAt))) && isBefore(new Date(absentOfUser?.outAt), endTimekeepingError) && isAfter(new Date(absentOfUser?.outAt),startTimekeepingError)) {
          errBefore15h30pPms.push({ time: absentOfUser?.outAt, type: TimekeepingError.SOON_15H30 })
        }
      });

      if (lateAndSoons && lateAndSoons.length > 0) {
        lateAndSoons.forEach(lateAndSoon => {
          if (!listUserTimekeepingErrors.find(value => value?.type === lateAndSoon?.type && isSameDay(new Date(value?.time), new Date(lateAndSoon?.time))))
            data.push(_newItem(v?.username, lateAndSoon?.type, lateAndSoon?.time, v?.enroll, v?.userId, v?.manager, mapManager.get(v?.manager)?.id, TimekeepingErrorStatus.IGNORE, TimekeepingErrorReason.VIOLATION_WITHOUT_REASON))
        })
      }
      if (absentUsers && absentUsers.length > 0) {
        absentUsers.forEach(absentUser => {
          if (!listUserTimekeepingErrors.find(value => value?.type === absentUser?.error && isSameDay(new Date(value?.time), new Date(absentUser?.time))))
            data.push(_newItem(v?.username, absentUser?.error, absentUser?.time, v?.enroll, v?.userId, v?.manager, mapManager.get(v?.manager)?.id, TimekeepingErrorStatus.IGNORE, innitReason))
        })
      }
      if (errAfter10Ams && errAfter10Ams.length > 0) {
        errAfter10Ams.forEach(errAfter10Am => {
          if (!listUserTimekeepingErrors.find(value => value?.type === TimekeepingError.LATE_10AM && isSameDay(new Date(value?.time), new Date(errAfter10Am?.time))))
            data.push(_newItem(v?.username, TimekeepingError.LATE_10AM, errAfter10Am?.time, v?.enroll, v?.userId, v?.manager, mapManager.get(v?.manager)?.id, TimekeepingErrorStatus.IGNORE, innitReason))
        })
      }
      if (errBefore15h30pPms && errBefore15h30pPms.length > 0) {
        errBefore15h30pPms.forEach(errBefore15h30pPm => {
          if (!listUserTimekeepingErrors.find(value => value?.type === TimekeepingError.SOON_15H30 && isSameDay(new Date(value?.time), new Date(errBefore15h30pPm?.time))))
            data.push(_newItem(v?.username, TimekeepingError.SOON_15H30, errBefore15h30pPm?.time, v?.enroll, v?.userId, v?.manager, mapManager.get(v?.manager)?.id, TimekeepingErrorStatus.IGNORE, innitReason))
        })
      }
    }
    data.sort((data1, data2) => (new Date(data1?.time).getTime() - new Date(data2?.time).getTime()));
    const promises = data.map(value => { return this.repository.save(value) })
    const totalBatch = Math.ceil(promises.length / 100)
    for (let i = 0; i < totalBatch; i++) {
      const batch = promises.splice(0, 100)
      await Promise.all(batch)
    }
  }

  async exportExcelErrorTimeKeeping(sheet: Worksheet, currentDate: Date) {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear()
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate);
    const users = await this.userRepository.find({ where: { isActive: true, flexibleTime: false } , relations:['contractHistory']});
    const timeKeepingErrors = await this.repository.find({
      where: {
        time: Between(startDate, endDate),
      }
    });
    const requests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThanOrEqual(endDate),
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });
    const contracts = await this.contractRepository.find();
    let mapContract = new Map();
    for (const contract of contracts) {
      mapContract.set(`${contract?.id}`, contract);
    }
    const userErrors: { enroll?: number, username?: string, manager?: string, errors?: TimekeepingErrorEntity[] }[] = [];

    sheet.columns = SHEET_ERROR_TIMEKEEPING_COLUMNS;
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
    let data = [];

    for (const timekeepingError of timeKeepingErrors) {
      const { enroll, username, manager } = timekeepingError;
      if (userErrors.find(v => v?.enroll === timekeepingError?.enroll)?.enroll) {
        userErrors.find(v => v?.enroll === timekeepingError?.enroll)?.errors.push(timekeepingError);
      } else {
        userErrors.push({ enroll, username, manager, errors: [timekeepingError] })
      }
    }

    for (const userError of userErrors) {
      const user = users.find(user => user?.enroll === userError?.enroll);
      if (user) {
        const { enroll, username, fullname, email, manager } = user;
        const leaveRequestOfUsers = requests.filter(leave => leave?.userId === user?.id);
        const listErrorOfUser = userError?.errors;
        const currentContract = this.__getCurrentContract(user?.contractHistory, mapContract);
        const typeUser = TypeUserTimekeepingError.find(v => v?.contractStatus === currentContract.status)?.type ?? '';

        let listMinusHalfWorkDay = [];
        let listMinusWorkDay = [];
        let listLateAndSoon = [];
        let listNoFingerprintData = [];

        let minusWorkDay = '';
        let lateAndSoon = '';
        let noFingerprintData = '';
        let minusHalfWorkDay = '';

        for (const error of listErrorOfUser) {
          const isInLeaveMorning = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.MORNING));
          const isInLeaveAfternoon = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.AFTERNOON));
          const isInLeaveFullDay = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.FULL_DAY));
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
          // check late and soon
          if ([TimekeepingError.LATE.toString(), TimekeepingError.SOON.toString()].includes(error?.type) && (!isHasReason || !isLeaderConfirm || (isLeaderConfirm && error?.reason === TimekeepingErrorReason.VIOLATION_WITHOUT_REASON))
            && ((TimekeepingError.LATE === error?.type && !isInLeaveMorning) || (TimekeepingError.SOON === error?.type && !isInLeaveAfternoon))) {
            listLateAndSoon.push(error);
            continue;
          }
          // check late 10am and soon 15h30 not confirm
          if (!(isLeaderConfirm && isHasReason) && [TimekeepingError.LATE_10AM.toString(), TimekeepingError.SOON_15H30.toString()].includes(error?.type) && isLate10AndSoon15hNotInLeave) {
            listMinusHalfWorkDay.push(error)
            continue
          }
          // check late 10am and soon 15h30 confirmed
          if (isLeaderConfirm && error?.reason === TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT && isLate10AndSoon15hNotInLeave) {
            listNoFingerprintData.push(error);
            continue;
          }
          if (isLeaderConfirm && [TimekeepingErrorReason.OFF_HALF_DAY.toString(), TimekeepingErrorReason.LATE_10AM_OR_SOON_15H30.toString()].includes(error?.reason) && isLate10AndSoon15hNotInLeave) {
            listMinusHalfWorkDay.push(error);
            continue;
          }
          // check Forgot fingerprint dot not confirm
          if (!isHasReason && isNoFingerprintDataNotInLeave) {
            listMinusHalfWorkDay.push(error);
            continue;
          }
          if ([TimekeepingError.NOT_CHECK_IN.toString(), TimekeepingError.NOT_CHECK_OUT.toString()].includes(error?.type) && error?.reason === TimekeepingErrorReason.OFF_FULL_DAY) {
            listMinusWorkDay.push(error);
            continue;
          }
          // check Forgot fingerprint dot confirmed
          if (isLeaderConfirm && error?.reason === TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT && isNoFingerprintDataNotInLeave) {
            listNoFingerprintData.push(error);
            continue;
          }
          if (isLeaderConfirm && error?.reason === TimekeepingErrorReason.OFF_HALF_DAY && isNoFingerprintDataNotInLeave) {
            listMinusHalfWorkDay.push(error);
            continue;
          }
          // check absent confirmed
          if (isLeaderConfirm && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT) {
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_IN });
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_OUT });
            continue;
          }
          if (isLeaderConfirm && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.OFF_FULL_DAY) {
            listMinusWorkDay.push(error);
            continue;
          }
          // check absent not confirm
          if (error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.OFF_HALF_DAY) {
            if (!(isInLeaveMorning || isInLeaveAfternoon)) listMinusHalfWorkDay.push(error);
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_IN });
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_OUT });
            continue;
          }
          if (!(isLeaderConfirm && isHasReason) && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST) {
            listMinusWorkDay.push(error);
          }
        }

        if (listLateAndSoon && listLateAndSoon.length > 0) {
          lateAndSoon = `Số lỗi: ${listLateAndSoon.length} (Đi trễ + về sớm) \n${listLateAndSoon.sort((c1, c2) => c1?.time.getTime() - c2?.time?.getTime()).map(({ time }) => '+ ' + format(new Date(time), 'dd-MM-yyyy HH:mm:ss')).join(`\n`)} \n`;
        }
        if (listNoFingerprintData && listNoFingerprintData.length > 0) {
          noFingerprintData = `Số lỗi: ${listNoFingerprintData.length} (Không có dữ liệu vân tay) \n${listNoFingerprintData.sort((c1, c2) => c1?.time.getTime() - c2?.time?.getTime()).map((v: any) => '+ ' + format(new Date(v?.time), 'dd-MM-yyyy') + ` - ${v?.type}`).join(`\n`)} \n`;
        }
        if (listMinusHalfWorkDay && listMinusHalfWorkDay.length > 0) {
          minusHalfWorkDay = `Số lỗi: ${listMinusHalfWorkDay.length} (Lỗi trừ nửa ngày công) \n${listMinusHalfWorkDay.sort((c1, c2) => c1?.time.getTime() - c2?.time?.getTime()).map((v: any) => '+ ' + format(new Date(v?.time), 'dd-MM-yyyy') + ` - ${v?.type}`).join(`\n`)} \n`;
        }
        if (listMinusWorkDay && listMinusWorkDay.length > 0) {
          minusWorkDay = `Số lỗi: ${listMinusWorkDay.length} (Lỗi trừ 1 ngày công) \n${listMinusWorkDay.sort((c1, c2) => c1?.time.getTime() - c2?.time?.getTime()).map((v: any) => '+ ' + format(new Date(v?.time), 'dd-MM-yyyy') + ` - ${v?.type}`).join(`\n`)}`;
        }

        data.push({
          enroll,
          username,
          fullname,
          email,
          type:typeUser,
          lateAndSoon: listLateAndSoon.length,
          noFingerprintData: listNoFingerprintData.length,
          errorMinusHalfWorkDay: listMinusHalfWorkDay.length,
          errorMinusWorkDay: listMinusWorkDay.length,
          manager,
          reason: '',
          managerConfirm: '',
          confirmToAdmin: '',
          note: `${lateAndSoon}  \n${noFingerprintData} \n${minusHalfWorkDay} \n${minusWorkDay}`,
        });
      }
    }

    data.sort((data1, data2) => (data1?.username >= data2?.username ? 1 : -1));
    sheet.addRows(data);
  }

  async sendMailErrorTimekeeping(user: UserIdentity, payload: any) {
    if (!payload?.type) throw new CBadRequestException(ErrorMessages.INVALID_EMAIL_TYPE);
    const currentDate = new Date(payload?.date || '');
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate);
    const month = currentDate.getMonth() + 1;
    const year = currentDate.getFullYear();
    const users = await this.userRepository.find({ where: { isActive: true, flexibleTime: false } });
    const timeKeepingErrors = await this.repository.find({
      where: {
        time: Between(startDate, endDate),
      }
    });
    const requests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThanOrEqual(endDate),
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });
    const userErrors: UserTimekeepingError[] = [];
    let data = [];
    const dataEmail = [];

    for (const timekeepingError of timeKeepingErrors) {
      const { enroll, username, manager } = timekeepingError;
      if (userErrors.find(v => v?.enroll === timekeepingError?.enroll)?.enroll) {
        userErrors.find(v => v?.enroll === timekeepingError?.enroll)?.errors.push(timekeepingError);
      } else {
        userErrors.push({ enroll, username, manager, errors: [timekeepingError] })
      }
    }
    data =  this._getDataMailCloseTheNumberTimekeepingError(userErrors, requests, users);
    data.map(v => {
      dataEmail.push({
        to: v?.email,
        type: payload?.type,
        data: { ...v, month, year, note: payload?.note },
      })
    })
    return await this.emailService.sendMail(dataEmail);
  }

  _getDataMailReportTimekeepingError(userErrors: UserTimekeepingError[], requests: RequestEntity[], users: UserEntity[]) {
    const data = [];
    for (const userError of userErrors) {
      const user = users.find(user => user?.enroll === userError?.enroll);
      if (user) {
        const { enroll, username, fullname, email, manager } = user;
        const leaveRequestOfUsers = requests.filter(leave => leave?.userId === user?.id);
        const listErrorOfUser = userError?.errors;

        let listMinusWorkDay = [];
        let listLateAndSoon = [];
        let listLate10AM = [];
        let listSoon15h30 = [];
        let listNoFingerprintData = [];
        let listNotKeeping = [];

        for (const error of listErrorOfUser) {
          const isInLeaveMorning = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.MORNING));
          const isInLeaveAfternoon = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.AFTERNOON));
          const isInLeaveFullDay = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.FULL_DAY));
          // remove error if inLeaveFullDay
          if (isInLeaveFullDay || (isInLeaveMorning && isInLeaveAfternoon)) {
            continue;
          }
          // check late and soon
          if ([TimekeepingError.LATE.toString(), TimekeepingError.SOON.toString()].includes(error?.type)) {
            listLateAndSoon.push(error);
            continue;
          }
          // check late 10am
          if (error?.type === TimekeepingError.LATE_10AM && !isInLeaveMorning) {
            listLate10AM.push(error)
            continue
          }
          // check soon 15h30
          if (error?.type === TimekeepingError.SOON_15H30 && !isInLeaveAfternoon) {
            listSoon15h30.push(error)
            continue
          }
          // check Forgot fingerprint dot
          if ((error?.type === TimekeepingError.NOT_CHECK_IN && !isInLeaveMorning) || (error?.type === TimekeepingError.NOT_CHECK_OUT && !isInLeaveAfternoon)) {
            listNoFingerprintData.push(error);
            continue;
          }
          // check absent
          if (error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST) {
            listMinusWorkDay.push(error);
            continue;
          }
        }
        listNotKeeping = listMinusWorkDay?.sort((c1, c2) => c1?.time - c2?.time)?.map(v => { return format(new Date(v?.time), 'dd-MM-yyyy') })

        data.push({
          enroll,
          username,
          fullname,
          email,
          lateAndSoon: listLateAndSoon.length,
          after10Am: listLate10AM.length,
          before15h30: listSoon15h30.length,
          noFingerprintData: listNoFingerprintData.length,
          errorMinusWorkDay: listNotKeeping.length,
          listMinusWorkDay,
          listNotKeeping,
        });
      }
    }
    return data;
  }

  _getDataMailRemindNotConfirmTimekeepingError(userErrors: UserTimekeepingError[], requests: RequestEntity[], users: UserEntity[]) {
    const data = [];
    for (const userError of userErrors) {
      const user = users.find(user => user?.enroll === userError?.enroll);
      if (user) {
        const { enroll, username, fullname, email, manager } = user;
        const leaveRequestOfUsers = requests.filter(leave => leave?.userId === user?.id);
        const listErrorOfUser = userError?.errors;

        let listMinusWorkDay = [];
        let listLateAndSoon = [];
        let listLate10AM = [];
        let listSoon15h30 = [];
        let listNoFingerprintData = [];
        let listNotKeeping = [];

        for (const error of listErrorOfUser) {
          const isInLeaveMorning = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.MORNING));
          const isInLeaveAfternoon = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.AFTERNOON));
          const isInLeaveFullDay = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.FULL_DAY));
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
          // check late and soon
          if ([TimekeepingError.LATE.toString(), TimekeepingError.SOON.toString()].includes(error?.type) && (!isHasReason || !isLeaderConfirm || (isLeaderConfirm && error?.reason === TimekeepingErrorReason.VIOLATION_WITHOUT_REASON))) {
            listLateAndSoon.push(error);
            continue;
          }
          // check late 10am and soon 15h30 not confirm
          if (!(isLeaderConfirm && isHasReason) && error?.type === TimekeepingError.LATE_10AM && !isInLeaveMorning) {
            listLate10AM.push(error)
            continue
          }
          if (!(isLeaderConfirm && isHasReason) && error?.type === TimekeepingError.SOON_15H30 && !isInLeaveAfternoon) {
            listSoon15h30.push(error)
            continue
          }
          // check late 10am and soon 15h30 confirmed
          if (isLeaderConfirm && error?.reason === TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT && isLate10AndSoon15hNotInLeave) {
            listNoFingerprintData.push(error);
            continue;
          }
          if (isLeaderConfirm && [TimekeepingErrorReason.OFF_HALF_DAY.toString(), TimekeepingErrorReason.LATE_10AM_OR_SOON_15H30.toString()].includes(error?.reason) && error?.type === TimekeepingError.SOON_15H30 && !isInLeaveAfternoon) {
            listSoon15h30.push(error);
            continue;
          }
          if (isLeaderConfirm && [TimekeepingErrorReason.OFF_HALF_DAY.toString(), TimekeepingErrorReason.LATE_10AM_OR_SOON_15H30.toString()].includes(error?.reason) && error?.type === TimekeepingError.LATE_10AM && !isInLeaveMorning) {
            listLate10AM.push(error);
            continue;
          }
          // check Forgot fingerprint dot
          if (isNoFingerprintDataNotInLeave) {
            listNoFingerprintData.push(error);
            continue;
          }
          // check absent confirmed
          if (isLeaderConfirm && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT) {
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_IN });
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_OUT });
            continue;
          }
          if (isLeaderConfirm && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.OFF_FULL_DAY) {
            listMinusWorkDay.push(error);
            continue;
          }
          // check absent not confirm
          if (error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.OFF_HALF_DAY) {
            if (!(isInLeaveMorning || isInLeaveAfternoon)) listMinusWorkDay.push(error);
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_IN });
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_OUT });
            continue;
          }
          if (!(isLeaderConfirm && isHasReason) && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST) {
            listMinusWorkDay.push(error);
          }
        }
        listNotKeeping = listMinusWorkDay?.sort((c1, c2) => c1?.time - c2?.time)?.map(v => { return format(new Date(v?.time), 'dd-MM-yyyy') })

        data.push({
          enroll,
          username,
          fullname,
          email,
          lateAndSoon: listLateAndSoon.length,
          after10Am: listLate10AM.length,
          before15h30: listSoon15h30.length,
          noFingerprintData: listNoFingerprintData.length,
          errorMinusWorkDay: listMinusWorkDay.length,
          listMinusWorkDay,
          listNotKeeping,
        });
      }
    }
    return data;
  }

  _getDataMailCloseTheNumberTimekeepingError(userErrors: UserTimekeepingError[], requests: RequestEntity[], users: UserEntity[]) {
    const data = [];
    for (const userError of userErrors) {
      const user = users.find(user => user?.enroll === userError?.enroll);
      if (user) {
        const { enroll, username, fullname, email, manager } = user;
        const leaveRequestOfUsers = requests.filter(leave => leave?.userId === user?.id);
        const listErrorOfUser = userError?.errors;

        let listMinusWorkDay = [];
        let listMinusWorkHalfDay = [];
        let listLateAndSoon = [];
        let listNoFingerprintData = [];
        let listLate10AM = [];
        let listSoon15h30 = [];
        let listNotKeeping = [];
        let listNotKeepingHalfDay = [];

        for (const error of listErrorOfUser) {
          const isInLeaveMorning = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.MORNING));
          const isInLeaveAfternoon = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.AFTERNOON));
          const isInLeaveFullDay = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.FULL_DAY));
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
          // check late and soon
          if ([TimekeepingError.LATE.toString(), TimekeepingError.SOON.toString()].includes(error?.type) && (!isHasReason || !isLeaderConfirm || (isLeaderConfirm && error?.reason === TimekeepingErrorReason.VIOLATION_WITHOUT_REASON))
            && ((TimekeepingError.LATE === error?.type && !isInLeaveMorning) || (TimekeepingError.SOON === error?.type && !isInLeaveAfternoon))) {
            listLateAndSoon.push(error);
            continue;
          }
          // check late 10am and soon 15h30 not confirm
          if ((!isHasReason || error?.reason === TimekeepingErrorReason.LATE_10AM_OR_SOON_15H30 ) && error?.type === TimekeepingError.LATE_10AM && !isInLeaveMorning) {
            listLate10AM.push(error)
            continue
          }
          if ((!isHasReason || error?.reason === TimekeepingErrorReason.LATE_10AM_OR_SOON_15H30 )&& error?.type === TimekeepingError.SOON_15H30 && !isInLeaveAfternoon) {
            listSoon15h30.push(error)
            continue
          }
          if (TimekeepingErrorReason.OFF_HALF_DAY === error?.reason && [TimekeepingError.LATE_10AM.toString(), TimekeepingError.SOON_15H30.toString()].includes(error?.type) && !isLate10AndSoon15hNotInLeave) {
            listMinusWorkDay.push(error);
            continue;
          }
          // check late 10am and soon 15h30 confirmed
          if (isLeaderConfirm && error?.reason === TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT && isLate10AndSoon15hNotInLeave) {
            listNoFingerprintData.push(error);
            continue;
          }
          // check Forgot fingerprint dot
          if([TimekeepingError.NOT_CHECK_IN.toString(), TimekeepingError.NOT_CHECK_OUT.toString()].includes(error?.type) && error?.reason === TimekeepingErrorReason.OFF_HALF_DAY && isNoFingerprintDataNotInLeave){
            listMinusWorkDay.push(error);
          }
          if([TimekeepingError.NOT_CHECK_IN.toString(), TimekeepingError.NOT_CHECK_OUT.toString()].includes(error?.type) && error?.reason === TimekeepingErrorReason.OFF_FULL_DAY){
            listMinusWorkDay.push(error);
          }
          if ([TimekeepingError.NOT_CHECK_IN.toString(), TimekeepingError.NOT_CHECK_OUT.toString()].includes(error?.type) && isNoFingerprintDataNotInLeave) {
            listNoFingerprintData.push(error);
            continue;
          }
          // check absent confirmed
          if (isLeaderConfirm && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT) {
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_IN });
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_OUT });
            continue;
          }
          if (error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.OFF_FULL_DAY) {
            listMinusWorkDay.push(error);
            continue;
          }
          // check absent not confirm
          if (error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.OFF_HALF_DAY) {
            if (!(isInLeaveMorning || isInLeaveAfternoon)) listMinusWorkDay.push(error);
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_IN });
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_OUT });
            continue;
          }
          if (!(isLeaderConfirm && isHasReason) && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST) {
            listMinusWorkDay.push(error);
          }
        }
        listNotKeeping = listMinusWorkDay?.sort((c1, c2) => c1?.time - c2?.time)?.map(v => { return format(new Date(v?.time), 'dd-MM-yyyy') })
        listNotKeepingHalfDay = listMinusWorkHalfDay?.sort((c1, c2) => c1?.time - c2?.time)?.map(v => { return format(new Date(v?.time), 'dd-MM-yyyy') })

        data.push({
          enroll,
          username,
          fullname,
          email,
          lateAndSoon: listLateAndSoon.length,
          after10Am: listLate10AM.length,
          before15h30: listSoon15h30.length,
          noFingerprintData: listNoFingerprintData.length,
          errorMinusWorkDay: listMinusWorkDay.length,
          listMinusWorkDay,
          listMinusWorkHalfDay,
          listNotKeeping,
          listNotKeepingHalfDay
        });
      }
    }
    return data;
  }

  async deleteTimekeepingError(id: string, user: UserIdentity) {
    const timekeepingError = await this.repository.findOne({ where: { id } });
    if (!timekeepingError) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_TIMEKEEPING_ERROR);
    }
    await this.repository.softDelete(timekeepingError?.id);
  }

  async downloadExcel(res: Response, date: string) {
    const currentDate = date ? new Date(date) : new Date();
    const month = currentDate.getMonth() + 1;
    const book = new Workbook();

    console.time('process => TimeKeepingError');
    const sheet = book.addWorksheet(`Lỗi chấm công tháng ${month}`);
    await this.exportExcelErrorTimeKeeping(sheet, currentDate);
    console.timeEnd('process => TimeKeepingError');

    const filename = `${month}_${currentDate.getFullYear()}_timekeeping_error.xlsx`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=' + filename,
    });
    await book.xlsx.write(res);
    res.end();
  }

  __checkErrorTimekeeping({ userTimekeepings, currentDate, dateCheck, item, dateInsert, users, requests, holidays }) {
    const data = [];
    const __newRow = (username?: string, inAt?: string, outAt?: string, time?: string, type?: string) => ({ username, inAt, outAt, time, type });
    for (const userTimekeeping of userTimekeepings) {
      const defaultDate = '01/01/2023';
      const enroll = userTimekeeping?.enroll;
      const user = users.find((v: UserEntity) => v?.enroll === enroll);
      const requestOfUsers = requests.filter((v: RequestEntity) => v?.userId === user?.id);
      const userWorkingHour = user?.userWorkingHour.find(v => startOfDay(new Date(v?.startAt)).getTime() <= new Date(dateCheck).getTime() && endOfDay(new Date(v?.endAt)).getTime() >= new Date(dateCheck).getTime() );
      const times = userTimekeeping?.times;
      const dateCheckWithRequest = new Date(format(item, 'yyyy-MM-dd hh:mm:ss'));
      let inAt: Date, outAt: Date;
      let isError = true;
      let isNotCheckInButHaveLeave = true, isNotCheckOutButHaveLeave = true;
      let checkInAfterTenAm = false, checkOutBeforeFifteenPm = false;
      let checkInLate = false, checkOutSoon = false;
      let checkInAfterTenAmAndHaveLeave = false, checkOutBeforeFifteenPmAndHaveLeave = false;
      let isHoliday = false;
      let late10amAndSoon15h30 = false;
      let startHoursAtMorningWork = userWorkingHour?.startWorkingHour ? new Date(`${defaultDate} ${userWorkingHour?.startWorkingHour}`).getHours() : START_HOURS_AT_MORNING_WORK;
      let startMinutesAtMorningWork = userWorkingHour?.startWorkingHour ? new Date(`${defaultDate} ${userWorkingHour?.startWorkingHour}`).getMinutes() : START_MINUTES_AT_MORNING_WORK;
      let endHoursAtAfternoonWork = userWorkingHour?.endWorkingHour ? new Date(`${defaultDate} ${userWorkingHour?.endWorkingHour}`).getHours() : END_HOURS_AT_AFTERNOON_WORK;
      let endMinutesAtAfternoonWork = userWorkingHour?.endWorkingHour ? new Date(`${defaultDate} ${userWorkingHour?.endWorkingHour}`).getMinutes() : END_MINUTES_AT_AFTERNOON_WORK;

      for (const time of times) {
        if (time?.inAt && ((getMonth(time?.inAt) + 1) === getMonth(currentDate) + 1 && getYear(time?.inAt) === getYear(currentDate)) && isSameDay(dateCheck, time?.inAt)) {
          inAt = time?.inAt;
        }
        if (time?.outAt && ((getMonth(time?.outAt) + 1) === getMonth(currentDate) + 1 && getYear(time?.outAt) === getYear(currentDate)) && isSameDay(dateCheck, time?.outAt)) {
          outAt = time?.outAt;
        }
      }

      if (!inAt && outAt) isNotCheckInButHaveLeave = false;
      if (inAt && !outAt) isNotCheckOutButHaveLeave = false;
      //check late and soon
      if (inAt && ((getHours(inAt) === startHoursAtMorningWork && getMinutes(inAt) > startMinutesAtMorningWork)
        || (getHours(inAt) > startHoursAtMorningWork && getHours(inAt) <= END_HOURS_AT_MORNING_WORK))) {
        checkInLate = true;
      }
      if (outAt && ((getHours(outAt) === endHoursAtAfternoonWork && getMinutes(outAt) < endMinutesAtAfternoonWork)
        || (getHours(outAt) < endHoursAtAfternoonWork && getHours(outAt) >= START_HOURS_AT_AFTERNOON_WORK))) {
        checkOutSoon = true;
      }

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
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.LATE_10AM));
      }
      if (!checkOutBeforeFifteenPmAndHaveLeave && checkOutBeforeFifteenPm && userInsert && !isHoliday && outAt) {
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.SOON_15H30));
      }
      if(checkInLate && !checkInAfterTenAm && !isHoliday && userInsert && inAt){
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.LATE));
      }
      if(checkOutSoon && !checkOutBeforeFifteenPm && !isHoliday && userInsert && outAt){
        data.push(__newRow(userInsert, inAtInsert, outAtInsert, timeInsert, TimekeepingError.SOON));
      }
    }
    return data;
  }

  __getCurrentContract(contracts: ContractHistoryEntity[], mapContract: any) {
    const date = new Date();
    const activeContracts = contracts.filter(v => v?.isActive);
    activeContracts.sort((a,b) => new Date(a?.startAt).getTime() - new Date(b?.startAt).getTime());
    const lastContract = activeContracts?.[activeContracts?.length -1];
    const contract = mapContract.get(lastContract?.contractId);
    const defaultRes = {...lastContract,contract};
    let res = defaultRes;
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

  _getPeriodTimekeepingError = (contracts : ContractHistoryEntity[],startMonth:Date,endMonth: Date) => {
    let startAt = new Date(startMonth);
    let endAt = new Date(endMonth);
    if(contracts && contracts?.length > 0){
      contracts.sort((a,b) => new Date(a?.startAt).getTime() - new Date(b?.startAt).getTime());
      const firstContract = contracts?.[0];
      const lastContract = contracts?.[contracts?.length -1];
      if(firstContract && firstContract?.startAt) startAt = startOfDay(add(new Date(firstContract?.startAt),{days: 1}));
      if(lastContract && lastContract?.endAt) endAt = endOfDay(new Date(lastContract?.endAt))
    }
    return {startAt, endAt}
  }

  _checkTimekeepingErrorInRequest = (timekeepingError:TimekeepingErrorEntity,requests:RequestEntity[], mapTimekeepingErrorPartialDay: Map<any,any>) => {
    let isInRequestLeave = false;
    let isInLeaveMorning = false;
    let isInLeaveAfternoon = false;
    let isInLeaveFullDay = false;
    requests.forEach(leave => {
      if(timekeepingError?.userId === leave?.userId){
        isInRequestLeave = this.__isInsideLeaveRequest(leave, new Date(timekeepingError?.time), mapTimekeepingErrorPartialDay.get(timekeepingError?.type)) ? true : isInRequestLeave; 
        isInLeaveMorning = this.__isInsideLeaveRequest(leave, new Date(timekeepingError?.time), RequestPartialTypes.MORNING) ? true : isInLeaveMorning; 
        isInLeaveAfternoon = this.__isInsideLeaveRequest(leave, new Date(timekeepingError?.time), RequestPartialTypes.AFTERNOON) ? true : isInLeaveAfternoon; 
        isInLeaveFullDay = this.__isInsideLeaveRequest(leave, new Date(timekeepingError?.time), RequestPartialTypes.FULL_DAY) ? true : isInLeaveFullDay; 
      }
    })
    return (isInRequestLeave ||isInLeaveFullDay || (isInLeaveAfternoon && isInLeaveMorning) || 
      (timekeepingError?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && timekeepingError?.reason === TimekeepingErrorReason.OFF_HALF_DAY && (isInLeaveMorning || isInLeaveAfternoon))
    )
  }

  _checkHoliday = (holidays: ConfigHolidayEntity[], day: Date) => {
    let check = false;
    holidays.forEach(holiday => {
      const isHoliday = holiday.startAt.getTime() <= day.getTime() && holiday.endAt.getTime() >= day.getTime();
      if (isHoliday) check = isHoliday;
    })
    return check;
  }
  __isInsideLeaveRequest(leave: RequestEntity, timeCheck: Date, partialDayCheck: string) {
    return (isSameDay(leave?.startAt, timeCheck) || isSameDay(leave?.endAt, timeCheck) || (isBefore(leave?.startAt, timeCheck) && isBefore(timeCheck, leave?.endAt)))
      && leave?.partialDay === partialDayCheck;
  }
  async createErrorsTimekeeping(id:string,user: UserIdentity, payload: CreateRequestsTimeKeepingDto) {
    const listUser = await this.userRepository.find();
    let mapManager = new Map();
    for (const user of listUser) {
      mapManager.set(`${user?.username}`, user);
    }
    const managerMap = listUser?.filter(manager => manager?.id === user.sub)
    const userFind = listUser?.filter(u => u?.id === user?.sub)
    const listDepartment = await this.departmentRepository.find();
    const departmentFilter = listDepartment?.filter(d => d?.id === userFind[0].departmentId)
    const { username, reason, time, type } = payload
    return await this.repository.save({
      id, username, reason, time, type, 
      manager:managerMap[0].manager,
      userId : user?.sub,
      companyId: departmentFilter[0].companyId,
      department: userFind[0].departmentId,
      leaderConfirm: TimekeepingErrorStatus.PENDING,
      managerId: mapManager.get(payload?.manager)?.id,
    });
  }

  async autoCreateRequest(date: Date) {
    const listRequests = [];
    let timeKeepingErrors = [];
    let currentDate = new Date(date);
    let startDate = startOfMonth(currentDate);
    let endDate = endOfMonth(currentDate);
    timeKeepingErrors = await this.repository.find({
      where: {
        time: Between(startDate, endDate),
      }
    });
    if(timeKeepingErrors.length === 0){
      currentDate.setMonth(currentDate.getMonth() - 1);
      startDate = startOfMonth(currentDate);
      endDate = endOfMonth(currentDate);
      timeKeepingErrors = await this.repository.find({
        where: {
          time: Between(startDate, endDate),
        }
      });
    }
    const users = await this.userRepository.find({ where: { isActive: true, flexibleTime: false } });
    const allocations = await this.allocateRepository.find({where:{
      startAt: LessThanOrEqual(endDate),
      endAt: MoreThanOrEqual(startDate),
    }})
    const projects = await this.projectRepository.find();
    const userProjects = await this.userProjectRepository.find();
    const requests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThanOrEqual(endDate),
        status: In([RequestStatuses.APPROVED,RequestStatuses.PENDING,RequestStatuses.REVIEWED]),
      },
      relations: ['reason', 'project']
    });
    const reasonLeaveWithoutPay = await this.reasonRepository.findOne({ where: { code: ReasonTypeCodes.WITHOUT_PAY_LEAVE } })
    const listTimekeepingPartialDay = [
      { type: TimekeepingError.LATE_10AM, partialDay: RequestPartialTypes.MORNING },
      { type: TimekeepingError.SOON_15H30, partialDay: RequestPartialTypes.AFTERNOON },
      { type: TimekeepingError.NOT_CHECK_IN, partialDay: RequestPartialTypes.MORNING },
      { type: TimekeepingError.NOT_CHECK_OUT, partialDay: RequestPartialTypes.AFTERNOON },
      { type: TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST, partialDay: RequestPartialTypes.FULL_DAY },
    ]

    const userErrors: { enroll?: number, username?: string, manager?: string, errors?: TimekeepingErrorEntity[] }[] = [];
    
    let listRequest = [];
    const CCU = 10;
    const defaultRequestTitle = 'System auto log because timekeepingError';
    const defaultRequestContent = 'Hệ thống tự động tạo xin nghỉ do vi phạm giờ làm';
    
    for (const timekeepingError of timeKeepingErrors) {
      const { enroll, username, manager } = timekeepingError;
      if (userErrors.find(v => v?.enroll === timekeepingError?.enroll)?.enroll) {
        userErrors.find(v => v?.enroll === timekeepingError?.enroll)?.errors.push(timekeepingError);
      } else {
        userErrors.push({ enroll, username, manager, errors: [timekeepingError] })
      }
    }

    for (const userError of userErrors) {
      const user = users.find(user => user?.enroll === userError?.enroll);
      if (user) {
        const { enroll, username, fullname, email, manager } = user;
        const leaveRequestOfUsers = requests.filter(leave => leave?.userId === user?.id);
        const listErrorOfUser = userError?.errors;
        const userAllocations = allocations.filter(v => v?.userId === user?.id);

        let listMinusHalfWorkDay = [];
        let listMinusWorkDay = [];
        let listLateAndSoon = [];
        let listNoFingerprintData = [];
        let listCreateRequest : TimekeepingErrorEntity[] = [];

        for (const error of listErrorOfUser) {
          const isInLeaveMorning = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.MORNING));
          const isInLeaveAfternoon = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.AFTERNOON));
          const isInLeaveFullDay = leaveRequestOfUsers.some(leave => this.__isInsideLeaveRequest(leave, error.time, RequestPartialTypes.FULL_DAY));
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
          // check late and soon
          if ([TimekeepingError.LATE.toString(), TimekeepingError.SOON.toString()].includes(error?.type) && (!isHasReason || !isLeaderConfirm || (isLeaderConfirm && error?.reason === TimekeepingErrorReason.VIOLATION_WITHOUT_REASON))) {
            listLateAndSoon.push(error);
            continue;
          }
          // check late 10am and soon 15h30 not confirm
          if (!(isLeaderConfirm && isHasReason) && [TimekeepingError.LATE_10AM.toString(), TimekeepingError.SOON_15H30.toString()].includes(error?.type) && isLate10AndSoon15hNotInLeave) {
            listMinusHalfWorkDay.push(error);
            listCreateRequest.push(error);
            continue
          }
          // check late 10am and soon 15h30 confirmed
          if (isLeaderConfirm && error?.reason === TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT && isLate10AndSoon15hNotInLeave) {
            listNoFingerprintData.push(error);
            continue;
          }
          if (isLeaderConfirm && [TimekeepingErrorReason.OFF_HALF_DAY.toString(), TimekeepingErrorReason.LATE_10AM_OR_SOON_15H30.toString()].includes(error?.reason) && isLate10AndSoon15hNotInLeave) {
            listMinusHalfWorkDay.push(error);
            listCreateRequest.push(error);
            continue;
          }
          // check Forgot fingerprint dot not confirm
          if (!isLeaderConfirm && error?.reason !== TimekeepingErrorReason.OFF_FULL_DAY && isNoFingerprintDataNotInLeave) {
            listMinusHalfWorkDay.push(error);
            listCreateRequest.push(error);
            continue;
          }
          if ([TimekeepingError.NOT_CHECK_IN.toString(), TimekeepingError.NOT_CHECK_OUT.toString()].includes(error?.type) && error?.reason === TimekeepingErrorReason.OFF_FULL_DAY) {
            let type = TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST;
            if(isInLeaveAfternoon) type = TimekeepingError.NOT_CHECK_IN;
            if(isInLeaveMorning) type = TimekeepingError.NOT_CHECK_OUT;
            listMinusWorkDay.push(error);
            listCreateRequest.push({...error,type});
            continue;
          }
          // check Forgot fingerprint dot confirmed
          if (isLeaderConfirm && error?.reason === TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT && isNoFingerprintDataNotInLeave) {
            listNoFingerprintData.push(error);
            continue;
          }
          if (isLeaderConfirm && error?.reason === TimekeepingErrorReason.OFF_HALF_DAY && isNoFingerprintDataNotInLeave) {
            listMinusHalfWorkDay.push(error);
            listCreateRequest.push(error);
            continue;
          }
          // check absent confirmed
          if (isLeaderConfirm && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT) {
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_IN });
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_OUT });
            continue;
          }
          if (error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.OFF_FULL_DAY) {
            let type = TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST;
            if(isInLeaveAfternoon) type = TimekeepingError.NOT_CHECK_IN;
            if(isInLeaveMorning) type = TimekeepingError.NOT_CHECK_OUT;
            listMinusWorkDay.push(error);
            listCreateRequest.push({...error,type});
            continue;
          }
          // check absent not confirm
          if (error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST && error?.reason === TimekeepingErrorReason.OFF_HALF_DAY) {
            if (!(isInLeaveMorning || isInLeaveAfternoon)) {
              listMinusHalfWorkDay.push(error);
              listCreateRequest.push({...error,type:TimekeepingError.NOT_CHECK_IN});
            }
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_IN });
            listNoFingerprintData.push({ ...error, type: TimekeepingError.NOT_CHECK_OUT });
            continue;
          }
          if (!(isLeaderConfirm && isHasReason) && error?.type === TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST) {
            let type = TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST;
            if(isInLeaveAfternoon) type = TimekeepingError.NOT_CHECK_IN;
            if(isInLeaveMorning) type = TimekeepingError.NOT_CHECK_OUT;
            listMinusWorkDay.push(error);
            listCreateRequest.push({...error,type});
          }
        }

        if(listCreateRequest && listCreateRequest.length > 0){
          for(const item of listCreateRequest){
            const dateRequest = new Date(item?.time);
            const partialDay = listTimekeepingPartialDay.find(v => v?.type === item?.type)?.partialDay;
            const days = partialDay === RequestPartialTypes.FULL_DAY ? LEAVE_FULL_DAY : LEAVE_HALF_DAY;
            const allocateRequests = userAllocations.find(v => new Date(v?.startAt).getTime() <= dateRequest.getTime() && new Date(v?.endAt).getTime() >= dateRequest.getTime() && v?.effort > EffortDefault.NON );
            const projectId = allocateRequests?.projectId;
            const conformerId = userProjects.find(v => v?.projectId === projectId && v?.roleInProject === RoleInProject.PM)?.userId;
            const { startAt,endAt } = convertDateStartAtAndEndAt(new Date(item?.time), new Date(item?.time), partialDay);
            if(projectId && conformerId && reasonLeaveWithoutPay){
              listRequest.push({
                userId:user?.id,
                projectId,
                conformerId,
                reasonId:reasonLeaveWithoutPay?.id,
                type:RequestTypes.LEAVE,
                partialDay,
                days,
                startAt,
                endAt,
                title:defaultRequestTitle,
                content:defaultRequestContent,
                status:RequestStatuses.APPROVED,
              })
            }
          }
        }
      }
    }
    await this.redis.set(LIST_REQUEST_ERROR_TIMEKEEPING, JSON.stringify(listRequest));
  }
  async createRequestErrorTimekeeping() {
    const CCU = 10;
    const dataRedis = await this.redis.getdel(LIST_REQUEST_ERROR_TIMEKEEPING);
    if (dataRedis && dataRedis?.length > 0) {
      const dataCreateRequests = isValidJson(dataRedis) ? JSON.parse(dataRedis) : [];
      if (dataCreateRequests && dataCreateRequests?.length > 0) {
        const requestPromises = dataCreateRequests.map(v => this.requestRepository.save(v));
        const totalBatch = Math.ceil(requestPromises.length / CCU)
        for (let i = 0; i < totalBatch; i++) {
          const batch = requestPromises.splice(0, CCU);
          await Promise.all(batch);
        }
      }
    }
  }

  async setDateCloseTimekeepingError(payload){
    const dateCloseTimekeeping = new Date(payload?.dateCloseTimekeeping);
    const dateCloseUpdateReasonTimekeeping = new Date(payload?.dateCloseUpdateReasonTimekeeping);
    await this.redis.set(DATE_CLOSE_TIMEKEEPING,dateCloseTimekeeping.toString());
    await this.redis.set(DATE_CLOSE_UPDATE_REASON_TIMEKEEPING,dateCloseUpdateReasonTimekeeping.toString());
    return true;
  }

  async getDateCloseTimekeeping() {
    let dateCloseTimekeeping =  await this.redis.get(DATE_CLOSE_TIMEKEEPING) ?? startOfDay(endOfMonth(new Date()));
    let dateCloseUpdateReasonTimekeeping =  await this.redis.get(DATE_CLOSE_UPDATE_REASON_TIMEKEEPING) ?? startOfDay(endOfMonth(new Date()));
    return {dateCloseUpdateReasonTimekeeping,dateCloseTimekeeping};
  }

  async blockAPIErrorTimekeeping(){
    let dateCloseTimekeeping =  await this.redis.get(DATE_CLOSE_TIMEKEEPING) ?? startOfDay(endOfMonth(new Date()));
    if(dateCloseTimekeeping){
      let endDate = new Date(dateCloseTimekeeping);
      const startTime = endDate?.getTime();
      const endTime = add(endDate,{days:7}).getTime();
      const currentDate = new Date().getTime();
      if(currentDate >= startTime && currentDate <= endTime){
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_ERROR_TIMEKEEPING)
      }
    }
  }

  async blockAPIUpdateReasonErrorTimekeeping(){
    let dateCloseUpdateReasonTimekeeping =  await this.redis.get(DATE_CLOSE_UPDATE_REASON_TIMEKEEPING) ?? startOfDay(endOfMonth(new Date()));
    if(dateCloseUpdateReasonTimekeeping){
      let endDate = new Date(dateCloseUpdateReasonTimekeeping);
      const blockTime = endDate?.getTime();
      const currentDate = new Date().getTime();
      if(currentDate >= blockTime){
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_ERROR_TIMEKEEPING)
      }
    }
  }

  async blockAPIConfirmErrorTimekeeping(){
    let dateCloseUpdateReasonTimekeeping =  await this.redis.get(DATE_CLOSE_UPDATE_REASON_TIMEKEEPING) ?? startOfDay(endOfMonth(new Date()));
    if(dateCloseUpdateReasonTimekeeping){
      let endDate = new Date(dateCloseUpdateReasonTimekeeping);
      const blockTime = endDate?.getTime();
      const currentDate = new Date().getTime();
      if(currentDate <= blockTime){
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_ERROR_TIMEKEEPING)
      }
    }
  }
}
