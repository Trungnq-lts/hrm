import * as path from 'path';
import { Injectable, PayloadTooLargeException } from '@nestjs/common';
import { In, LessThan, LessThanOrEqual, MoreThan, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ErrorMessages } from '@Constant/error';
import { RequestEntity } from '@/entities/request.entity';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { CBadRequestException } from '@Common/exception';
import { ReasonTypeCodes, ReasonTypeLeaveCodes } from '@Constant/reason-type';
import { Response } from 'express';
import {
  END_NIGHT_HOUR,
  MAX_HOUR_OT,
  MIDNIGHT,
  MIN_HOUR_OT,
  OtRequestFrom,
  RequestOtPartialTypes,
  RequestPartialTypes,
  RequestStatuses,
  RequestTypes,
  START_NIGHT_HOUR,
  TimeFormat,
} from '@Constant/request';
import { ApproveRequestDto, CreateRequestDto, RejectRequestDto, ReviewRequestDto, UpdateOTRequestDto, UpdateRequestDto } from '../dto';
import { UserEntity } from '@/entities/user.entity';
import { UserIdentity } from '@Decorator/auth.decorator';
import { isBefore, differenceInBusinessDays, isEqual, getMonth, differenceInMinutes, getHours, getDay, addDays, getDate, isAfter, getYear, startOfMonth, endOfMonth, format, startOfYear, endOfYear, getMinutes } from 'date-fns';
import { ReasonService } from '@/reasons/services/reasons.service';
import { UserContract, UserRoles } from '@Constant/user';
import { ReasonLeaveCodes, ReasonOTCodes } from '@Constant/reason';
import { ReasonLeaveConfigs, ReasonOTConfigs } from '@/reasons/data/reason';
import { PmCreateOtDto } from '../dto/PmCreateOt.dto';
import { ConfigHolidayEntity } from '@/entities/configHoliday.entity';
import { HolidayType } from '@Constant/holiday';
import { Day } from '@Constant/day';
import { ProjectEntity } from '@/entities/project.entity';
import { ProjectCodes, projectDaily, ProjectStatuses } from '@Constant/project';
import { uploadRequestsExcelTODO } from '../dto/uploadRequestsExcel.dto';
import { AdminCreateOT } from '../dto/uploadOTExcel.dto';
import { FilesService } from '@/files/services/files.service';
import { ContractEntity } from '@/entities/contract.entity';
import { ReasonEntity } from '@/entities/reason.entity';
import { checkUserRole } from '@Util/checkrole';
import { RolePerms } from '@Constant/role';
import { RoleEntity } from '@/entities/role.entity';
import { AllocationEntity } from '@/entities/allocation.entity';
import { Workbook, Worksheet } from 'exceljs';
import { TimeKeepingEntity } from '@/entities/timekeeping.entity';
import { NotificationService } from '@/notification/services/notification.service';
import { ApproveTitle, ENotification, generateNotificationBodyApprove, NotificationType } from '@Constant/notification';
import { ContractHistoryEntity } from '@/entities/contractHistory.entity';
import { StatusContract } from '@Constant/type-employee';
import { UserProjectEntity } from '@/entities/user-project.entity';
import { NotificationFirebaseService } from '@/firebase/services/firebase.service';
import { DeviceEntity } from '@/entities/device.entity';

const INIT_DAYS = 0;
const HOLIDAY_CALCULATOR_PARAM = 0.5;
const STANDARD_WORKING_HOURS = 8;
const MAXIMUM_WITHOUT_PAY_LEAVE = 30;
const ONE_HOUR_LUNCH_BREAK = 1;
const START_HOUR_LUNCH_BREAK = 12;
const END_WORKING_MORNING_HOUR = 11;
const START_WORKING_AFTERNOON_HOUR = 13;
const ADVANCE_ANNUAL_LEAVE_MAX = -12;
const REASON_LEAVES = [
  {
    code: ReasonLeaveCodes.COMPASSIONATE_LEAVE,
    invalid: ErrorMessages.INVALID_REQUEST_CREATE_COMPASSIONATE_LEAVE,
  },
  {
    code: ReasonLeaveCodes.ENGAGEMENT_LEAVE,
    invalid: ErrorMessages.INVALID_REQUEST_CREATE_ENGAGEMENT_LEAVE,
  },
  {
    code: ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE,
    invalid: ErrorMessages.INVALID_REQUEST_CREATE_LESS_THAN_THREE_AGE_MATERNITY_LEAVE,
  },
  {
    code: ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE,
    invalid: ErrorMessages.INVALID_REQUEST_CREATE_FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE,
  },
  {
    code: ReasonLeaveCodes.VACATION_LEAVE,
    invalid: ErrorMessages.INVALID_REQUEST_CREATE_VACATION_LEAVE,
  },
];

const months = [
  { month: 1, name: 'Jan' },
  { month: 2, name: 'Feb' },
  { month: 3, name: 'Mar' },
  { month: 4, name: 'Apr' },
  { month: 5, name: 'May' },
  { month: 6, name: 'Jun' },
  { month: 7, name: 'Jul' },
  { month: 8, name: 'Aug' },
  { month: 9, name: 'Sep' },
  { month: 10, name: 'Oct' },
  { month: 11, name: 'Nov' },
  { month: 12, name: 'Dec' },
]

@Injectable()
export class RequestService extends TypeOrmCrudService<RequestEntity> {
  constructor(
    @InjectRepository(RequestEntity)
    private requestRepository: Repository<RequestEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(ConfigHolidayEntity)
    private holidayRepository: Repository<ConfigHolidayEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
    @InjectRepository(ContractEntity)
    private contractRepository: Repository<ContractEntity>,
    @InjectRepository(ContractHistoryEntity)
    private contractHistoryRepository: Repository<ContractHistoryEntity>,
    @InjectRepository(UserProjectEntity)
    private userProjectRepository: Repository<UserProjectEntity>,
    @InjectRepository(RoleEntity)
    private roleRepository: Repository<RoleEntity>,
    @InjectRepository(AllocationEntity)
    private allocationRepository: Repository<AllocationEntity>,
    @InjectRepository(TimeKeepingEntity)
    private timeKeepingRepository: Repository<TimeKeepingEntity>,
    @InjectRepository(DeviceEntity)
    private deviceRepository: Repository<DeviceEntity>,
    private reasonService: ReasonService,
    private filesService: FilesService,
    private notiSerive: NotificationService,
    private notificationFireBasesService: NotificationFirebaseService
  ) {
    super(requestRepository);
  }

  // check request special
  __isSpecialLeaveRequest(reason) {
    return (reason?.code === ReasonLeaveCodes.SICK_LEAVE
      || reason?.code === ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE
      || reason?.code === ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE
      || reason?.code === ReasonLeaveCodes.MATERNITY_LEAVE);
  }

  // check request period exceeding project
  __checkRequestPeriodExceedingProject(project: ProjectEntity, payloadStartAt: Date, payloadEndAt: Date, projectStartAt: Date, projectEndAt: Date) {
    if (project?.code !== ProjectCodes.DAILY_LEAVE) {
      if ((isBefore(payloadStartAt, projectStartAt) && isBefore(projectEndAt, payloadEndAt))
        || (isBefore(payloadStartAt, projectStartAt) && isBefore(payloadEndAt, projectEndAt))
        || (isBefore(projectStartAt, payloadStartAt) && isBefore(projectEndAt, payloadEndAt))
        || (isBefore(payloadStartAt, projectStartAt) && isBefore(payloadEndAt, projectStartAt))
        || (isBefore(projectEndAt, payloadEndAt) && isBefore(projectEndAt, projectStartAt))
      )
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_ERROR_TIME_RANGE);
    }
  }

  // check request duplicate time create
  __checkRequestDuplicateTimeCreate(requests: RequestEntity[], payloadStartAt: Date, payloadEndAt: Date, payloadType: String) {
    const hasRequestDuplicateTime = requests.some(r => {
      const startAt = new Date(r?.startAt);
      const endAt = new Date(r?.endAt);
      if (payloadType === RequestTypes.LEAVE) {
        return (
          (isBefore(payloadStartAt, endAt) && isBefore(startAt, payloadStartAt))
          || (isBefore(startAt, payloadEndAt) && isBefore(payloadEndAt, endAt))
          || (isBefore(payloadStartAt, startAt) && isBefore(endAt, payloadEndAt))
          || (isEqual(payloadStartAt, startAt) || isEqual(payloadEndAt, endAt))
          || (isEqual(payloadStartAt, endAt) || isEqual(payloadEndAt, startAt))
        );
      } else if (payloadType === RequestTypes.OT) {
        return (
          (isBefore(payloadStartAt, endAt) && isBefore(startAt, payloadStartAt))
          || (isBefore(startAt, payloadEndAt) && isBefore(payloadEndAt, endAt))
          || (isBefore(payloadStartAt, startAt) && isBefore(endAt, payloadEndAt))
          || (isEqual(payloadStartAt, startAt) || isEqual(payloadEndAt, endAt))
        );
      }
    });
    if (hasRequestDuplicateTime) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_DUPLICATE_TIME);
  }

  // check request duplicate time update
  __checkRequestDuplicateTimeUpdate(id: string, requestsCheckOverlap: RequestEntity[], payloadStartAt: Date, payloadEndAt: Date, payloadType: String) {
    const hasRequestDuplicateTime = requestsCheckOverlap.some(r => {
      const startAt = new Date(r?.startAt);
      const endAt = new Date(r?.endAt);
      if (payloadType === RequestTypes.LEAVE) {
        return (
          (isBefore(payloadStartAt, endAt) && isBefore(startAt, payloadStartAt) && r?.id !== id)
          || (isBefore(startAt, payloadEndAt) && isBefore(payloadEndAt, endAt) && r?.id !== id)
          || (isBefore(payloadStartAt, startAt) && isBefore(endAt, payloadEndAt) && r?.id !== id)
          || ((isEqual(payloadStartAt, startAt) || isEqual(payloadEndAt, endAt)) && r?.id !== id)
          || ((isEqual(payloadStartAt, endAt) || isEqual(payloadEndAt, startAt)) && r?.id !== id)
        );
      } else if (payloadType === RequestTypes.OT) {
        return (
          (isBefore(payloadStartAt, endAt) && isBefore(startAt, payloadStartAt) && r?.id !== id)
          || (isBefore(startAt, payloadEndAt) && isBefore(payloadEndAt, endAt) && r?.id !== id)
          || (isBefore(payloadStartAt, startAt) && isBefore(endAt, payloadEndAt) && r?.id !== id)
          || ((isEqual(payloadStartAt, startAt) || isEqual(payloadEndAt, endAt)) && r?.id !== id)
        );
      }
    });

    if (hasRequestDuplicateTime) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_DUPLICATE_TIME);
  }

  // check user create request
  __checkUserCreateLeaveRequest(contract: ContractEntity, reason: ReasonEntity) {
    if (![ReasonTypeLeaveCodes.WITHOUT_PAY_LEAVE.toString(), ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE, ReasonTypeLeaveCodes.COMPENSATIVE_LEAVE].includes(reason?.code)
      && ![UserContract.HDCT_1_NAM.toString(), UserContract.HDCT_2_NAM.toString(), UserContract.HDKXDTH.toString()].includes(contract?.code)
    ) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_WITH_CTV_OR_PROBATION);
    }
  }

  // validate request OT night
  __checkRequestOtNight(payloadStartAt: Date, payloadEndAt: Date) {
    if (getDay(payloadStartAt) !== getDay(payloadEndAt)) {
      if (getHours(payloadStartAt) < START_NIGHT_HOUR && (getHours(payloadEndAt) <= END_NIGHT_HOUR || getHours(payloadEndAt) > MIDNIGHT)) {
        throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST);
      }
      if (getHours(payloadStartAt) >= START_NIGHT_HOUR && getHours(payloadEndAt) > END_NIGHT_HOUR) {
        throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST);
      }
    }
    if (getDay(payloadStartAt) === getDay(payloadEndAt)) {
      if (getHours(payloadStartAt) >= MIDNIGHT && getHours(payloadStartAt) < END_NIGHT_HOUR && getHours(payloadEndAt) > END_NIGHT_HOUR) {
        throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST);
      }
      if (getHours(payloadStartAt) < START_NIGHT_HOUR && getHours(payloadEndAt) > START_NIGHT_HOUR) {
        throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST);
      }
    }
  }

  __getHourRequestOtNight(payloadStartAt: Date, payloadEndAt: Date) {
    let hourRequestOT: { startAt: Date, endAt: Date }[] = [];
    let startNightHour = new Date(payloadStartAt);
    startNightHour.setHours(START_NIGHT_HOUR); startNightHour.setMinutes(0);
    let endNightHour = new Date(payloadEndAt);
    endNightHour.setHours(END_NIGHT_HOUR); endNightHour.setMinutes(0);
    if (getDay(payloadStartAt) !== getDay(payloadEndAt)) {
      if (isBefore(payloadStartAt, startNightHour) && (isBefore(payloadEndAt, endNightHour))) {
        hourRequestOT.push({ startAt: payloadStartAt, endAt: startNightHour });
        hourRequestOT.push({ startAt: startNightHour, endAt: payloadEndAt });
      } else if (isAfter(payloadStartAt, startNightHour) && isAfter(payloadEndAt, endNightHour)) {
        hourRequestOT.push({ startAt: payloadStartAt, endAt: endNightHour });
        hourRequestOT.push({ startAt: endNightHour, endAt: payloadEndAt });
      }
    }
    if (getDay(payloadStartAt) === getDay(payloadEndAt)) {
      if (isBefore(payloadStartAt, endNightHour) && isAfter(payloadEndAt, endNightHour)) {
        hourRequestOT.push({ startAt: payloadStartAt, endAt: endNightHour });
        hourRequestOT.push({ startAt: endNightHour, endAt: payloadEndAt });
      } else if (isBefore(payloadStartAt, startNightHour) && isAfter(payloadEndAt, startNightHour)) {
        hourRequestOT.push({ startAt: payloadStartAt, endAt: startNightHour });
        hourRequestOT.push({ startAt: startNightHour, endAt: payloadEndAt });
      }
    }
    return hourRequestOT;
  }

  // check leave request with type ANNUAL_LEAVE and COMPENSATIVE_LEAVE
  __checkOffDaysAndOffOtDays(auth: UserEntity, reason: ReasonEntity, actualLeaveDays: number, contract: ContractEntity) {
    if (auth?.offDays > 0 && reason?.code === ReasonTypeCodes.ANNUAL_LEAVE && actualLeaveDays > auth?.offDays) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_OFF_DAYS);
    } else if (auth?.offDays === 0 && reason.code === ReasonTypeCodes.ANNUAL_LEAVE) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_ANNUAL_LEAVE);
    }
    if (auth?.offOtDays > 0 && reason?.code === ReasonTypeCodes.COMPENSATIVE_LEAVE && actualLeaveDays > auth?.offOtDays) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_OFF_OT_DAYS);
    } else if (auth?.offOtDays === 0 && reason?.code === ReasonTypeCodes.COMPENSATIVE_LEAVE) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_COMPENSATIVE_LEAVE);
    }
    if (auth?.reserveOffDays > 0 && reason?.code === ReasonTypeCodes.ANNUAL_RESERVE_LEAVE && actualLeaveDays > auth?.reserveOffDays) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_COMPENSATION_OFF_DAYS);
    } else if (auth?.reserveOffDays === 0 && reason?.code === ReasonTypeCodes.ANNUAL_RESERVE_LEAVE) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_ANNUAL_RESERVE_LEAVE);
    }
    if (auth?.reserveOffOtDays > 0 && reason?.code === ReasonTypeCodes.COMPENSATIVE_RESERVE_LEAVE && actualLeaveDays > auth?.reserveOffOtDays) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_COMPENSATION_OFF_OT_DAYS);
    } else if (auth?.reserveOffOtDays === 0 && reason?.code === ReasonTypeCodes.COMPENSATIVE_RESERVE_LEAVE) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_COMPENSATIVE_RESERVE_LEAVE);
    }
  }

  // check type ot client
  __checkTypeClientRequestOtOnHoliday(holiday: ConfigHolidayEntity[], payloadStartAt: Date, payloadEndAt: Date) {
    for (let i = 0; i < holiday.length; i++) {
      if (
        ((payloadStartAt >= holiday[i]?.startAt && payloadEndAt <= holiday[i].endAt)
          || (payloadStartAt >= holiday[i]?.startAt && differenceInBusinessDays(payloadEndAt, holiday[i]?.endAt) + 1 <= 1)
        )
        && holiday[i].type === HolidayType.HOLIDAY
      ) {
        return ReasonOTCodes.CLIENT_3_OT;
      } else if (
        ((payloadStartAt >= holiday[i]?.startAt && payloadEndAt <= holiday[i].endAt)
          || (payloadStartAt >= holiday[i]?.startAt && differenceInBusinessDays(payloadEndAt, holiday[i]?.endAt) + 1 <= 1)
        )
        && holiday[i].type === HolidayType.COMPENSATORY_HOLIDAY
      ) {
        return ReasonOTCodes.CLIENT_2_OT;
      }
    }
  }

  // check type ot company
  __checkTypeCompanyRequestOtOnHoliday(holiday: ConfigHolidayEntity[], payloadStartAt: Date, payloadEndAt: Date) {
    for (let i = 0; i < holiday.length; i++) {
      if (
        ((payloadStartAt >= holiday[i]?.startAt && payloadEndAt <= holiday[i].endAt)
          || (payloadStartAt >= holiday[i]?.startAt && differenceInBusinessDays(payloadEndAt, holiday[i]?.endAt) + 1 <= 1)
        )
        && holiday[i].type === HolidayType.HOLIDAY
      ) {
        return ReasonOTCodes.OT3;
      } else if (
        ((payloadStartAt >= holiday[i]?.startAt && payloadEndAt <= holiday[i].endAt)
          || (payloadStartAt >= holiday[i]?.startAt && differenceInBusinessDays(payloadEndAt, holiday[i]?.endAt) + 1 <= 1)
        )
        && holiday[i].type === HolidayType.COMPENSATORY_HOLIDAY
      ) {
        return ReasonOTCodes.OT2;
      }
    }
  }

  // calculator work ot
  __calculatorOTWork(reasonOt, partialDay, dayOts) {
    if (reasonOt && reasonOt?.days && partialDay === RequestOtPartialTypes.DAYTIME) {
      return dayOts;
      //* reasonOt?.days;
    } else if (reasonOt && reasonOt?.days && partialDay === RequestOtPartialTypes.NIGHT) {
      return dayOts;
      //* reasonOt?.days + dayOts * ReasonOTOnPartialDayConfigs.find(v => v?.partialDay === RequestOtPartialTypes.NIGHT)?.days;
    }
  }

  // check partialDay
  __checkPartialDay(payloadStartAt, payloadEndAt) {
    if (
      (getDay(payloadStartAt) !== getDay(payloadEndAt)
        && getHours(payloadStartAt) >= START_NIGHT_HOUR
        && getHours(payloadEndAt) <= END_NIGHT_HOUR)
      ||
      (getDay(payloadStartAt) === getDay(payloadEndAt)
        && getHours(payloadStartAt) >= MIDNIGHT
        && getHours(payloadEndAt) <= END_NIGHT_HOUR)
    ) {
      return RequestOtPartialTypes.NIGHT;
    }
  }

  __convertDateStartAtAndEndAt(start: Date, end: Date, partialDay: string) {
    if (partialDay === RequestPartialTypes.FULL_DAY) {
      start.setHours(0);
      start.setMinutes(0);
      start.setSeconds(0);

      end.setHours(23);
      end.setMinutes(59);
      end.setSeconds(59);
    }

    if (partialDay === RequestPartialTypes.MORNING) {
      start.setHours(8);
      start.setMinutes(30);
      start.setSeconds(0);

      end.setHours(12);
      end.setMinutes(0);
      end.setSeconds(0);
    }

    if (partialDay === RequestPartialTypes.AFTERNOON) {
      start.setHours(13);
      start.setMinutes(0);
      start.setSeconds(0);

      end.setHours(17);
      end.setMinutes(30);
      end.setSeconds(0);
    }

    return { startAt: start, endAt: end };
  }

  __isBetween(allocation: AllocationEntity, dateCheck: Date) {
    return ((isBefore(allocation?.startAt, dateCheck) && isBefore(dateCheck, allocation?.endAt))
      || (getMonth(allocation?.startAt) === getMonth(dateCheck)
        && getYear(allocation?.startAt) === getYear(dateCheck)
        && getDate(allocation?.startAt) === getDate(dateCheck))
      || (getMonth(allocation?.endAt) === getMonth(dateCheck)
        && getYear(allocation?.endAt) === getYear(dateCheck)
        && getDate(allocation?.endAt) === getDate(dateCheck))
    );
  }

  __checkLeaveWithinAllocate(allocations: AllocationEntity[], payloadStartAt: Date, payloadEndAtOt: Date) {
    const arrStartEnd = [payloadStartAt, payloadEndAtOt];
    let error = true;

    allocations && allocations.length > 0 && arrStartEnd.map(time => {
      for (const allocation of allocations) {
        if (this.__isBetween(allocation, time)) {
          error = false;
          break;
        }
      }
    });
    if (error) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_WITH_PROJECT_EXCEED_ALLOCATE);
  }

  async _checkCreateRequestInDailyProject(startDate: Date, endDate: Date, user: UserIdentity) {
    const allocation = await this.allocationRepository.find({ where: { startAt: LessThanOrEqual(endDate), endAt: MoreThan(startDate), effort: MoreThan(0), userId: user?.sub } });
    if (allocation?.length) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_WITH_PROJECT_DAILY);
    }
  }

  async _checkTotalAllocationUser(startDate: Date, endDate: Date, user: UserIdentity) {
    const allocation = await this.allocationRepository.find({ where: { startAt: LessThanOrEqual(endDate), endAt: MoreThan(startDate), userId: user?.sub } });
    let totalAllocate = allocation?.reduce((total: number, allocate: AllocationEntity) => {
      return total + allocate?.effort;
    }, 0)
    if (totalAllocate < 1) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_OT);
    }
  }

  async create(user: UserIdentity, payload: CreateRequestDto): Promise<any> {
    let days = INIT_DAYS;
    let status = RequestStatuses.PENDING;
    const requests = await this.repo.find({ where: { userId: user?.sub, status: Not(RequestStatuses.REJECTED) } });
    const holiday = await this.holidayRepository.find();
    const payloadStartAt = new Date(payload?.startAt);
    const payloadEndAtLeave = addDays(new Date(payload?.endAt), 1);
    const payloadEndAtOt = new Date(payload?.endAt);
    const auth = await this.userRepository.findOne(user?.sub);
    const project = await this.projectRepository.findOne({ where: { id: payload?.projectId } });
    const projectStartAt = new Date(project?.startAt);
    const projectEndAt = new Date(project?.endAt);
    const contract = await this.contractRepository.findOne({ where: { id: auth?.contractId } });
    const allocations = await this.allocationRepository.find({ where: { projectId: payload?.projectId, userId: user?.sub } });
    const isProjectDailyLeave = project?.code === projectDaily.DailyLeave;

    this.__checkRequestDuplicateTimeCreate(requests, payloadStartAt, payloadEndAtOt, payload?.type);
    if (project?.status === ProjectStatuses.CLOSED) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_WITH_PROJECT_CLOSED);
    if (!(project?.code.includes('Manager')) && (!allocations || allocations.length === 0) && !isProjectDailyLeave) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_WITH_PROJECT_NOT_EXITS_ALLOCATE);
    if (!project?.code.includes('Manager')) {
      if (isProjectDailyLeave) { await this._checkCreateRequestInDailyProject(payloadStartAt, payloadEndAtOt, user) }
      else { this.__checkLeaveWithinAllocate(allocations, payloadStartAt, payloadEndAtOt); }
    }
    if (
      getMonth(payloadStartAt) !== getMonth(payloadEndAtLeave) &&
      getDate(payloadEndAtLeave) !== 1
    )
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_DEFERENT_MONTH);
    if (payload?.type === RequestTypes.LEAVE) {
      const reason = await this.reasonService.findOne({ id: payload?.reasonId });
      const validCode = reason?.code.split('_').pop();
      const actualLeaveDays = differenceInBusinessDays(payloadEndAtLeave, payloadStartAt);
      const title = `${auth?.username} - ${reason?.title}`;
      days = payload?.partialDay !== RequestPartialTypes.FULL_DAY ? actualLeaveDays * HOLIDAY_CALCULATOR_PARAM : actualLeaveDays;

      if (validCode !== RequestTypes.LEAVE) throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_TYPE);
      this.__checkUserCreateLeaveRequest(contract, reason);
      this.__checkOffDaysAndOffOtDays(auth, reason, days, contract);
      if (this.__isSpecialLeaveRequest(reason)) Number(user?.role) === UserRoles.PM ? (status = RequestStatuses.REVIEWED) : status;
      if (project?.code === ProjectCodes.DAILY_LEAVE) status = RequestStatuses.REVIEWED;

      if (reason?.code === ReasonTypeCodes.WITHOUT_PAY_LEAVE) {
        const now = new Date();
        const reasonLeaveWithoutPay = await this.reasonService.findOne({ where: { code: ReasonTypeCodes.WITHOUT_PAY_LEAVE } });
        const meRequestWithoutPay = await this.repo.find({ where: { userId: auth?.id, reasonId: reasonLeaveWithoutPay.id } });
        const filterLeaveRequestInYear = meRequestWithoutPay.filter((value) => value?.startAt.getFullYear() === now.getFullYear());
        const reducer = (accumulator: number, item: RequestEntity) => { return accumulator + item['days'] };
        const days = filterLeaveRequestInYear.reduce(reducer, 0);
        if (actualLeaveDays + days > MAXIMUM_WITHOUT_PAY_LEAVE && ![UserContract.CTV.toString(), UserContract.HDTV].includes(contract?.code)) throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_WITHOUT_PAY_LEAVE);
      }
      if (REASON_LEAVES.find(rl => rl?.code === reason?.code)) {
        const reasonLeave = ReasonLeaveConfigs.find(item => item?.customCode === reason?.code);
        if (actualLeaveDays > reasonLeave?.limitDays) throw new CBadRequestException(REASON_LEAVES.find(rl => rl?.code === reason?.code)?.invalid);
      }

      const images: any = payload?.files;
      const files = images ? images.map((v: any) => v?.response?.url || v?.url) : null;

      if (files && files.length > 0) await this.filesService.updateUsed(files, true);

      const startAt = this.__convertDateStartAtAndEndAt(payloadStartAt, payloadEndAtOt, payload?.partialDay)?.startAt;
      const endAt = this.__convertDateStartAtAndEndAt(payloadStartAt, payloadEndAtOt, payload?.partialDay)?.endAt;
      this.__checkRequestDuplicateTimeCreate(requests, startAt, endAt, payload?.type);
      return await this.repo.save({ ...payload, userId: user?.sub, status, days, title, files, startAt, endAt });
    } else if (payload?.type === RequestTypes.OT) {
      let partialDay = RequestOtPartialTypes.DAYTIME;
      let hourOt = differenceInMinutes(payloadEndAtOt, payloadStartAt) / 60;
      let dayOts = 0;
      let reasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.OT1 } });
      const validCode = payload?.reasonId.split('_').pop();

      if (validCode !== RequestTypes.OT) throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_TYPE);
      this.__checkRequestPeriodExceedingProject(project, payloadStartAt, payloadEndAtOt, projectStartAt, projectEndAt);
      await this._checkTotalAllocationUser(payloadStartAt, payloadEndAtOt, user);
      if (hourOt === MIN_HOUR_OT) throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST_MIN_HOURS);
      if (getHours(payloadStartAt) === START_HOUR_LUNCH_BREAK || (getHours(payloadEndAtOt) === START_HOUR_LUNCH_BREAK  && getMinutes(payloadEndAtOt) > 0)
      ) {
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_BETWEEN_12AM_AND_1PM);
      }
      if (getHours(payloadStartAt) <= END_WORKING_MORNING_HOUR && getHours(payloadEndAtOt) >= START_WORKING_AFTERNOON_HOUR) {
        hourOt = hourOt - ONE_HOUR_LUNCH_BREAK;
      }

      if(payload?.reasonId === OtRequestFrom.CLIENT_OT && allocations && allocations.length > 0)
      {
        const unbill = allocations.every(allocate => allocate.billable === false )
        if(unbill)
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_OT_WITH_ALLOCATION_UNBILLABLE);
      }
      
      let hourRequestOT = [];
      hourRequestOT = this.__getHourRequestOtNight(payloadStartAt, payloadEndAtOt);
      if (hourRequestOT.length == 0) {
        hourRequestOT.push({ startAt: payloadStartAt, endAt: payloadEndAtOt });
      }
      let data: any = [];
      for (const value of hourRequestOT) {
        let detachPartialDay = RequestOtPartialTypes.DAYTIME;
        let detachHourOt = differenceInMinutes(value?.endAt, value?.startAt) / 60;
        let detachDayOts = 0;
        let detachReasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.OT1 } });
        if (getHours(value?.startAt) <= END_WORKING_MORNING_HOUR && getHours(value?.endAt) >= START_WORKING_AFTERNOON_HOUR) {
          detachHourOt = detachHourOt - ONE_HOUR_LUNCH_BREAK;
        }
        if (payload?.reasonId === OtRequestFrom.CLIENT_OT) {
          detachReasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.CLIENT_1_OT } });
          if (getDay(value?.startAt) === Day.SUNDAY || (getHours(value?.startAt) >= 22 && getHours(value?.endAt) <= 6)) {
            detachReasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.CLIENT_2_OT } });
          }
          const reasonOtCode = this.__checkTypeClientRequestOtOnHoliday(holiday, value?.startAt, value?.endAt);
          if (reasonOtCode) detachReasonOtDefault = await this.reasonService.findOne({ where: { code: reasonOtCode } });
        } else if (payload?.reasonId === OtRequestFrom.COMPANY_OT) {
          if (getDay(value?.startAt) === Day.SUNDAY || (getHours(value?.startAt) >= 22 && getHours(value?.endAt) <= 6)) {
            detachReasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.OT2 } });
          }
          const reasonOtCode = this.__checkTypeCompanyRequestOtOnHoliday(holiday, value?.startAt, value?.endAt);
          if (reasonOtCode) detachReasonOtDefault = await this.reasonService.findOne({ where: { code: reasonOtCode } });
        }
        // check partialDay
        detachPartialDay = this.__checkPartialDay(value?.startAt, value?.endAt) ? this.__checkPartialDay(value?.startAt, value?.endAt) : detachPartialDay;
        detachDayOts = detachHourOt / STANDARD_WORKING_HOURS;
        const title = `${auth?.username} - ${detachReasonOtDefault?.title}`;
        const reasonOt = ReasonOTConfigs.find(item => item.customCode === detachReasonOtDefault?.code);
        // calculator work ot
        days = this.__calculatorOTWork(reasonOt, detachPartialDay, detachDayOts);
        const rs = await this.repo.save({ ...payload, startAt: value?.startAt, endAt: value?.endAt, userId: user?.sub, status, days, title, hours: detachHourOt, partialDay: detachPartialDay, reasonId: detachReasonOtDefault?.id });
        data.push(rs);
      }
      return data;
    }
  }

  async update(id: string, user: UserIdentity, payload: UpdateRequestDto): Promise<RequestEntity> {
    const requestsCheckOverlap = await this.repo.find({ where: { userId: user?.sub, status: Not(RequestStatuses.REJECTED) } });
    const request = await this.repo.findOne({ where: { id: id } });
    const holiday = await this.holidayRepository.find();
    const payloadStartAt = new Date(payload?.startAt);
    const payloadEndAtLeave = addDays(new Date(payload?.endAt), 1);
    const payloadEndAtOt = new Date(payload?.endAt);
    const auth = await this.userRepository.findOne(user?.sub);
    const project = await this.projectRepository.findOne({ where: { id: payload?.projectId } });
    const projectStartAt = new Date(project?.startAt);
    const projectEndAt = new Date(project?.endAt);
    const contract = await this.contractRepository.findOne({ where: { id: auth?.contractId } });
    const allocations = await this.allocationRepository.find({ where: { projectId: payload?.projectId, userId: user?.sub } });
    let days = INIT_DAYS;
    let status = RequestStatuses.PENDING;
    const isProjectDailyLeave = project?.code === projectDaily.DailyLeave;

    if (!request) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_REQUEST);
    this.__checkRequestDuplicateTimeUpdate(id, requestsCheckOverlap, payloadStartAt, payloadEndAtOt, request?.type);
    if (project?.status === ProjectStatuses.CLOSED) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_WITH_PROJECT_CLOSED);
    if (!(project?.code.includes('Manager')) && (!allocations || allocations.length === 0)) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_WITH_PROJECT_NOT_EXITS_ALLOCATE);
    if (!project?.code.includes('Manager')) {
      if (isProjectDailyLeave) { await this._checkCreateRequestInDailyProject(payloadStartAt, payloadEndAtOt, user) }
      else { this.__checkLeaveWithinAllocate(allocations, payloadStartAt, payloadEndAtOt); }
    }
    if (getMonth(payloadStartAt) !== getMonth(payloadEndAtLeave) && getDate(payloadEndAtLeave) !== 1) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_DEFERENT_MONTH);
    }
    if (request?.type === RequestTypes.LEAVE) {
      const reason = await this.reasonService.findOne({ id: payload?.reasonId });
      const validCode = reason?.code.split('_').pop();
      const actualLeaveDays = differenceInBusinessDays(payloadEndAtLeave, payloadStartAt);
      const title = auth?.username + ' - ' + reason?.title;
      days = payload?.partialDay !== RequestPartialTypes.FULL_DAY ? actualLeaveDays * HOLIDAY_CALCULATOR_PARAM : actualLeaveDays;

      if (validCode !== RequestTypes.LEAVE) throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_TYPE);
      this.__checkUserCreateLeaveRequest(contract, reason);
      this.__checkOffDaysAndOffOtDays(auth, reason, days, contract);
      if (this.__isSpecialLeaveRequest(reason)) Number(user?.role) === UserRoles.PM ? (status = RequestStatuses.REVIEWED) : status;

      if (reason?.code === ReasonTypeCodes.WITHOUT_PAY_LEAVE) {
        const now = new Date();
        const reasonLeaveWithoutPay = await this.reasonService.findOne({ where: { code: ReasonTypeCodes.WITHOUT_PAY_LEAVE } });
        const meRequestWithoutPay = await this.repo.find({ where: { userId: auth?.id, reasonId: reasonLeaveWithoutPay.id } });
        const filterLeaveRequestInYear = meRequestWithoutPay.filter((value) => value?.startAt.getFullYear() === now.getFullYear());
        const reducer = (accumulator: number, item: RequestEntity) => { return accumulator + item['days'] };
        const days = filterLeaveRequestInYear.reduce(reducer, 0);
        if (actualLeaveDays + days > MAXIMUM_WITHOUT_PAY_LEAVE) throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_CREATE_WITHOUT_PAY_LEAVE);
      }
      if (REASON_LEAVES.find(rl => rl?.code === reason?.code)) {
        const reasonLeave = ReasonLeaveConfigs.find(item => item?.customCode === reason?.code);
        if (actualLeaveDays > reasonLeave?.limitDays) throw new CBadRequestException(REASON_LEAVES.find(rl => rl?.code === reason?.code)?.invalid);
      }

      const currentFiles: any = request?.files;
      const images: any = payload?.files;
      const files = images ? images.map((v: any) => v?.response?.url || v?.url) : null;

      if (currentFiles && currentFiles.length > 0) {
        const filesNotUse = currentFiles.filter((v: any) => !(files.includes(v)));
        await this.filesService.updateUsed(filesNotUse, false);
      }
      if (files && files.length > 0) await this.filesService.updateUsed(files, true);

      const startAt = this.__convertDateStartAtAndEndAt(payloadStartAt, payloadEndAtOt, payload?.partialDay)?.startAt;
      const endAt = this.__convertDateStartAtAndEndAt(payloadStartAt, payloadEndAtOt, payload?.partialDay)?.endAt;
      this.__checkRequestDuplicateTimeUpdate(id, requestsCheckOverlap, startAt, endAt, request?.type);
      return await this.repo.save({ ...payload, id, userId: user?.sub, status, days, title, files, startAt, endAt });
    } else if (request?.type === RequestTypes.OT) {
      const validCode = payload?.reasonId.split('_').pop();
      let hourOt = differenceInMinutes(payloadEndAtOt, payloadStartAt) / 60;
      let dayOts = INIT_DAYS;
      let reasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.OT1 } });
      let partialDay = RequestOtPartialTypes.DAYTIME;

      if (validCode !== RequestTypes.OT) throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_TYPE);
      this.__checkRequestPeriodExceedingProject(project, payloadStartAt, payloadEndAtOt, projectStartAt, projectEndAt);
      await this._checkTotalAllocationUser(payloadStartAt, payloadEndAtOt, user);
      if (hourOt === MIN_HOUR_OT) throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST_MIN_HOURS);
      if (getHours(payloadStartAt) === START_HOUR_LUNCH_BREAK || (getHours(payloadEndAtOt) === START_HOUR_LUNCH_BREAK  && getMinutes(payloadEndAtOt) > 0)
      ) {
        throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_BETWEEN_12AM_AND_1PM);
      }
      if (getHours(payloadStartAt) <= END_WORKING_MORNING_HOUR && (getHours(payloadEndAtOt) >= START_WORKING_AFTERNOON_HOUR)) {
        hourOt = hourOt - ONE_HOUR_LUNCH_BREAK;
      }
      this.__checkRequestOtNight(payloadStartAt, payloadEndAtOt);

      // check type OT
      if (payload?.reasonId === OtRequestFrom.CLIENT_OT) {
        reasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.CLIENT_1_OT } });
        if (getDay(payloadStartAt) === Day.SUNDAY) {
          reasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.CLIENT_2_OT } });
        }
        const reasonOtCode = this.__checkTypeClientRequestOtOnHoliday(holiday, payloadStartAt, payloadEndAtOt);
        if (reasonOtCode) reasonOtDefault = await this.reasonService.findOne({ where: { code: reasonOtCode } });
      } else if (payload?.reasonId === OtRequestFrom.COMPANY_OT) {
        if (getDay(payloadStartAt) === Day.SUNDAY) {
          reasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.OT2 } });
        }
        const reasonOtCode = this.__checkTypeCompanyRequestOtOnHoliday(holiday, payloadStartAt, payloadEndAtOt);
        if (reasonOtCode) reasonOtDefault = await this.reasonService.findOne({ where: { code: reasonOtCode } });
      }
      // check partialDay
      partialDay = this.__checkPartialDay(payloadStartAt, payloadEndAtOt) ? this.__checkPartialDay(payloadStartAt, payloadEndAtOt) : partialDay;
      dayOts = hourOt / STANDARD_WORKING_HOURS;
      const title = `${auth?.username} - ${reasonOtDefault?.title}`;
      const reasonOt = ReasonOTConfigs.find(item => item.customCode === reasonOtDefault?.code);
      // calculator work ot
      days = this.__calculatorOTWork(reasonOt, partialDay, dayOts);

      return await this.repo.save({ ...payload, id: id, userId: user?.sub, status, days, title, hours: hourOt, partialDay, reasonId: reasonOtDefault?.id });
    }
  }

  async updateOTDay(id: string, params: UpdateOTRequestDto) {
    const request = await this.repo.findOne({ where: { id: id } });
    if (!request) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_REQUEST);
    return await this.repo.save({ ...params, id: id })
  }

  async review(user: UserIdentity, data: ReviewRequestDto) {
    const payload: ApproveRequestDto = { note: '' };
    const requests = await this.repo.find();
    let list = [];
    if (user && data && data?.listRequestId) {
      for (const item of data?.listRequestId) {
        const findRequest = requests.find(v => v?.id === item.id);
        if (findRequest && !([RequestStatuses.APPROVED.toString(), RequestStatuses.REJECTED.toString(), RequestStatuses.REVIEWED.toString()].includes(findRequest?.status))) {
          const rs = await this.approve(item?.id, user, payload);
          list.push(rs);
        }
      }
    }
    return list;
  }
  async approveMultipleRequest(user: UserIdentity, data: ReviewRequestDto) {
    const payload: ApproveRequestDto = { note: '' };
    const requests = await this.repo.find();
    let list = [];
    if (user && data && data?.listRequestId) {
      for (const item of data?.listRequestId) {
        const findRequest = requests.find(v => v?.id === item.id);
        if (findRequest && !([RequestStatuses.APPROVED.toString(), RequestStatuses.REJECTED.toString()].includes(findRequest?.status))) {
          const rs = await this.approve(item?.id, user, payload);
          list.push(rs);
        }

      }
    }
    return list;
  }

  async approve(id: string, user: UserIdentity, payload: ApproveRequestDto) {
    const request = await this.repo.findOne(id, {
      relations: ['project'],
    });
    const userConfirm = await this.userRepository.findOne({ where: { id: user?.sub } });
    const userRequest = await this.userRepository.findOne({ where: { id: request?.userId } });
    const reason = await this.reasonService.findOne({ where: { id: request?.reasonId } });
    const listRole = await this.roleRepository.find();
    let listRoleIds: number[] = [];

    if (listRole && listRole.length > 0) {
      listRoleIds = listRole.map(({ id }) => (id));
    }

    if (!listRoleIds.includes(userConfirm?.roleId))
      throw new CBadRequestException(ErrorMessages.INVALID_ROLE_IN_SYSTEM);
    if (!request || !request?.status || request?.status === RequestStatuses.APPROVED || request?.status === RequestStatuses.REJECTED) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_STATUS);
    }
    const params = { request, userRequest, reason, payload, user };
    const roles = [
      RolePerms.APPROVE_REJECT_LEAVE_REQUEST_NORMAL
    ];
    if (!checkUserRole(user, roles)) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_DECISION_REQUEST);
    }

    // Push notification web
    const typeNoti =  request?.type === RequestTypes.LEAVE ? NotificationType.REQUEST_LEAVE : NotificationType.REQUEST_OT;
    const titleNoti = request?.type === RequestTypes.LEAVE ? ENotification.APPROVE_LEAVE_TITLE : ENotification.APPROVE_OT_TITLE;
    const bodyNoti = request?.type === RequestTypes.LEAVE ? ENotification.APPPROVE_LEAVE_BODY : ENotification.APPPROVE_OT_BODY;
    const timeFormat = request?.type === RequestTypes.LEAVE ? TimeFormat.LEAVE : TimeFormat.OT;
    this.notiSerive.sendNotification(request.userId, typeNoti, titleNoti, bodyNoti, {
      startAt: format(request.startAt, timeFormat),
      endAt: format(request.endAt, timeFormat),
      projectTitle: request?.project?.title || '',
    });
    //End push notification

    // Push notification App
    const devices = await this.deviceRepository.find({ where: { userId: request.userId, isActive: true } });
    const tokens = devices?.map(device => device.deviceToken);
    if (tokens.length) {
      const type = request.type === RequestTypes.LEAVE ? "xin nghỉ" : "OT"
      await this.notificationFireBasesService.sendNotificationToTokensService(tokens, ApproveTitle, generateNotificationBodyApprove(type, request?.project?.title))
    }
    return request?.type === RequestTypes.LEAVE ? await this.approveLeave(params) : await this.approveOT(params);
  }

  async approveLeave({ request, userRequest, reason, payload, user }) {
    if (user?.sub === request?.userId) throw new CBadRequestException(ErrorMessages.CAN_NOT_APPROVE_REQUEST);
    if (reason?.code === ReasonLeaveCodes.ANNUAL_LEAVE) {
      const offDays = userRequest?.offDays - request?.days;
      if (offDays < 0) throw new CBadRequestException(ErrorMessages.NOT_ENOUGH_DAY_OFF,userRequest)
      await this.userRepository.save({ ...userRequest, offDays });
      return await this.repo.save({ id: request?.id, status: RequestStatuses.APPROVED, note: payload?.note });
    }
    if (reason?.code === ReasonLeaveCodes.COMPENSATIVE_LEAVE) {
      const offOtDays = userRequest?.offOtDays - request?.days;
      if (offOtDays < 0) throw new CBadRequestException(ErrorMessages.NOT_ENOUGH_DAY_OFF,userRequest)
      await this.userRepository.save({ ...userRequest, offOtDays });
      return await this.repo.save({ id: request?.id, status: RequestStatuses.APPROVED, note: payload?.note });
    }
    if (reason?.code === ReasonLeaveCodes.ANNUAL_RESERVE_LEAVE) {
      const reserveOffDays = userRequest?.reserveOffDays - request?.days;
      if (reserveOffDays < 0) throw new CBadRequestException(ErrorMessages.NOT_ENOUGH_DAY_OFF,userRequest)
      await this.userRepository.save({ ...userRequest, reserveOffDays });
      return await this.repo.save({ id: request?.id, status: RequestStatuses.APPROVED, note: payload?.note });
    }
    if (reason?.code === ReasonLeaveCodes.COMPENSATIVE_RESERVE_LEAVE) {
      const reserveOffOtDays = userRequest?.reserveOffOtDays - request?.days;
      if (reserveOffOtDays < 0) throw new CBadRequestException(ErrorMessages.NOT_ENOUGH_DAY_OFF,userRequest)
      await this.userRepository.save({ ...userRequest, reserveOffOtDays });
      return await this.repo.save({ id: request?.id, status: RequestStatuses.APPROVED, note: payload?.note });
    }
    if (this.__isSpecialLeaveRequest(reason)) {
      if (checkUserRole(user, [RolePerms.APPROVE_LEAVE_REQUEST_SPECIAL_OR_OT])) {
        return await this.repo.save({ id: request?.id, status: RequestStatuses.APPROVED, note: payload?.note });
      } else {
        return await this.repo.save({ id: request?.id, status: RequestStatuses.REVIEWED, note: payload?.note });
      }
    }
    return await this.repo.save({ id: request?.id, status: RequestStatuses.APPROVED, note: payload?.note });
  }

  async approveOT({ request, userRequest, reason, payload, user }) {
    if (checkUserRole(user, [RolePerms.APPROVE_LEAVE_REQUEST_SPECIAL_OR_OT])) {
      const reasonOt = ReasonOTConfigs.find(item => item?.customCode === reason?.code);

      const offOtDays = userRequest?.offOtDays + request?.hours * reasonOt?.ofOTDays / STANDARD_WORKING_HOURS;

      await this.userRepository.save({ ...userRequest, id: userRequest?.id, offOtDays });
      if (reasonOt && request?.partialDay === RequestOtPartialTypes.DAYTIME) {
        return await this.repo.save({ id: request?.id, status: RequestStatuses.APPROVED, note: payload?.note });
      } else if (reasonOt && request?.partialDay === RequestOtPartialTypes.NIGHT) {
        return await this.repo.save({ id: request?.id, status: RequestStatuses.APPROVED, note: payload?.note });
      }
    } else {
      return await this.repo.save({ id: request?.id, status: RequestStatuses.REVIEWED, note: payload?.note });
    }
  }

  async reject(id: string, payload: RejectRequestDto) {
    const request = await this.findOne(id);
    if (!request
      || !request.status
      || request?.status === RequestStatuses.APPROVED
      || request?.status === RequestStatuses.REJECTED) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_STATUS);
    }
    return await this.repo.save({ id: id, status: RequestStatuses.REJECTED, note: payload?.note });
  }

  async fetchRequestByConformerId(userId: string) {
    return await this.repo.find({ relations: ['conformer', 'project', 'reason'], where: { userId } });
  }

  async fetchRequestByUserId(userId: string, isMember: boolean) {
    let where = isMember ? [{ userId }] : [{ userId }, { conformerId: userId }];
    const [result, total] = await this.repo.findAndCount({ relations: ['conformer', 'project', 'user', 'reason'], where });
    return { data: result, total: total };
  }

  async pmCreateOtOfTeam(user: UserIdentity, payload: PmCreateOtDto): Promise<any> {
    if (!checkUserRole(user, [RolePerms.GET_REQUESTS_BY_PROJECT])) throw new CBadRequestException(ErrorMessages.INVALID_ROLE_PM_CREATE_OT);
    const listUserId = payload?.listUserOT.map(v => (v.userId));
    const requests = await this.repo.find({ where: { userId: In(listUserId), status: Not(RequestStatuses.REJECTED) } });
    const holiday = await this.holidayRepository.find();
    const payloadStartAt = new Date(payload?.startAt);
    const payloadEndAt = new Date(payload?.endAt);
    const auth = await this.userRepository.findOne(user?.sub);
    const project = await this.projectRepository.findOne({ where: { id: payload?.projectId } });
    const projectStartAt = new Date(project?.startAt);
    const projectEndAt = new Date(project?.endAt);
    const validCode = payload?.reasonId.split('_').pop();
    let partialDay = RequestOtPartialTypes.DAYTIME;
    let status = RequestStatuses.REVIEWED;
    let hourOt = differenceInMinutes(payloadEndAt, payloadStartAt) / 60;
    let dayOts = INIT_DAYS;
    let reasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.OT1 } });
    let days = INIT_DAYS;

    if (validCode !== RequestTypes.OT) throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_TYPE);
    this.__checkRequestPeriodExceedingProject(project, payloadStartAt, payloadEndAt, projectStartAt, projectEndAt);
    this.__checkRequestDuplicateTimeCreate(requests, payloadStartAt, payloadEndAt, payload?.type);
    if (project?.status === ProjectStatuses.CLOSED) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_WITH_PROJECT_CLOSED);
    if (getMonth(payloadStartAt) !== getMonth(payloadEndAt)) throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_DEFERENT_MONTH);
    if (hourOt > MAX_HOUR_OT) throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST_HOURS);
    if (hourOt <= MIN_HOUR_OT) throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST_MIN_HOURS);
    if (getHours(payloadStartAt) === START_HOUR_LUNCH_BREAK || (getHours(payloadEndAt) === START_HOUR_LUNCH_BREAK)
    ) {
      throw new CBadRequestException(ErrorMessages.CAN_NOT_CREATE_REQUEST_BETWEEN_12AM_AND_1PM);
    }
    if (getHours(payloadStartAt) <= END_WORKING_MORNING_HOUR && (getHours(payloadEndAt) >= START_WORKING_AFTERNOON_HOUR)) {
      hourOt = hourOt - ONE_HOUR_LUNCH_BREAK;
    }

    if ((hourOt > MAX_HOUR_OT - 1) &&
      !(getHours(payloadStartAt) <= END_WORKING_MORNING_HOUR && getHours(payloadEndAt) >= START_WORKING_AFTERNOON_HOUR)) {
      throw new CBadRequestException(ErrorMessages.INVALID_OT_REQUEST_HOURS);
    }
    let hourRequestOT = [];
    hourRequestOT = this.__getHourRequestOtNight(payloadStartAt, payloadEndAt);
    if (hourRequestOT.length == 0) {
      hourRequestOT.push({ startAt: payloadStartAt, endAt: payloadEndAt });
    }
    let listRequestUser = []
    for (const value of hourRequestOT) {
      let detachPartialDay = RequestOtPartialTypes.DAYTIME;
      let detachHourOt = differenceInMinutes(value?.endAt, value?.startAt) / 60;
      let detachDayOts = 0;
      let detachReasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.OT1 } });
      if (getHours(value?.startAt) <= END_WORKING_MORNING_HOUR && getHours(value?.endAt) >= START_WORKING_AFTERNOON_HOUR) {
        detachHourOt = detachHourOt - ONE_HOUR_LUNCH_BREAK;
      }
      if (payload?.reasonId === OtRequestFrom.CLIENT_OT) {
        detachReasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.CLIENT_1_OT } });
        if (getDay(value?.startAt) === Day.SUNDAY) {
          detachReasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.CLIENT_2_OT } });
        }
        const reasonOtCode = this.__checkTypeClientRequestOtOnHoliday(holiday, value?.startAt, value?.endAt);
        if (reasonOtCode) detachReasonOtDefault = await this.reasonService.findOne({ where: { code: reasonOtCode } });
      } else if (payload?.reasonId === OtRequestFrom.COMPANY_OT) {
        if (getDay(value?.startAt) === Day.SUNDAY) {
          detachReasonOtDefault = await this.reasonService.findOne({ where: { code: ReasonOTCodes.OT2 } });
        }
        const reasonOtCode = this.__checkTypeCompanyRequestOtOnHoliday(holiday, value?.startAt, value?.endAt);
        if (reasonOtCode) detachReasonOtDefault = await this.reasonService.findOne({ where: { code: reasonOtCode } });
      }
      // check partialDay
      detachPartialDay = this.__checkPartialDay(value?.startAt, value?.endAt) ? this.__checkPartialDay(value?.startAt, value?.endAt) : detachPartialDay;
      detachDayOts = detachHourOt / STANDARD_WORKING_HOURS;
      const title = `${auth?.username} - ${detachReasonOtDefault?.title}`;
      const reasonOt = ReasonOTConfigs.find(item => item.customCode === detachReasonOtDefault?.code);
      // calculator work ot
      days = this.__calculatorOTWork(reasonOt, detachPartialDay, detachDayOts);
      const listUserOT = payload.listUserOT.map(v => (
        listRequestUser.push({ ...payload, startAt: value?.startAt, endAt: value?.endAt, userId: v?.userId, status, days, title, hours: detachHourOt, partialDay: detachPartialDay, reasonId: detachReasonOtDefault?.id })
      ));
    }
    return await this.repo.save(listRequestUser);
  }

  //import from  excel file
  async startUploadFileLeaveExcel(file: Express.Multer.File) {
    const fileExt = path.extname(file.originalname);
    if (
      !['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype)
    ) {
      return false;
    }

    if (fileExt !== '.xlsx') return false;

    let XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    const data = XLSX.utils.sheet_to_json(ws, {
      // header: 1,
      raw: false,
      // dateNF: 'yyyy-mm-dd',
    });

    // Get data from database to compare
    const getDataProject = this.projectRepository.find({ title: 'DAILY_LEAVE' });
    const projectInData = await getDataProject;
    const dailyLeaveId = projectInData[0]?.id;
    const getDataUser = this.userRepository.find();
    const usersInData = await getDataUser;
    const getRequest = this.requestRepository.find({ type: 'LEAVE' });
    const requestsInData = await getRequest;
    const reasonsInData = await this.reasonService.find();
    const reasonsInDataAnnual = await this.reasonService.findOne({ code: 'ANNUAL_LEAVE' });
    const reasonsInDataCompensative = await this.reasonService.findOne({ code: 'COMPENSATIVE_LEAVE' });

    // handle request from excel
    const listRequestLeaves: uploadRequestsExcelTODO[] = [];

    //create requets from excel file
    data.forEach(item => {
      const request: uploadRequestsExcelTODO = new uploadRequestsExcelTODO();
      const account = item['Account']?.trim()?.toLocaleLowerCase();
      // convert leave date

      if (account) {
        // Handle start at leave
        let listNumber = item['Leave Date']?.split('/');
        let month;
        let day;
        let year;
        if (listNumber?.length === 3 && listNumber) {
          month = parseInt(listNumber[0], 10) - 1;
          day = parseInt(listNumber[1], 10);
          year = parseInt(listNumber[2], 10);
          if (listNumber[2]?.length === 2) {
            year = parseInt('20' + listNumber[2], 10);
          } else if (listNumber[2]?.length === 5) {
            year = new Date().getFullYear();
          } else if (parseInt(listNumber[2], 10) < 2020) {
            year = new Date().getFullYear();
          }
        } else if (listNumber?.length === 1) {
          listNumber = item[3]?.split('-');
          day = parseInt(listNumber[0], 10);
          year = new Date().getFullYear();
          switch (listNumber[1]?.trim()) {
            case 'Jan':
              month = 0;
              break;
            case 'Feb':
              month = 1;
              break;
            case 'Mar':
              month = 2;
              break;
            case 'Apr':
              month = 3;
              break;
            case 'May':
              month = 4;
              break;
            case 'Jun':
              month = 5;
              break;
            case 'Jul':
              month = 6;
              break;
            case 'Aug':
              month = 7;
              break;
            case 'Sep':
              month = 8;
              break;
            case 'Oct':
              month = 9;
              break;
            case 'Nov':
              month = 10;
              break;
            case 'Dec':
              month = 11;
              break;
            default:
              break;
          }
        }
        const startAt = new Date(year, month, day);

        // determine the end date
        const numberLeave = parseFloat(item['No Day Off']);
        let endAt;
        numberLeave <= 1
          ? (endAt = startAt)
          : (endAt = new Date(startAt?.getTime() + 86400000 * (numberLeave - 1)));

        // find id user
        let userId = '';
        for (const user of usersInData) {
          if (user?.username === account?.toLocaleLowerCase() && user?.id) {
            userId = user?.id;
            break;
          }
        }

        // find id leader;
        let leaderId = '';
        const emailLeader = item['Leader EmailAddress']?.trim()?.toLocaleLowerCase();
        for (const user of usersInData) {
          if (user?.email == emailLeader) {
            leaderId = user?.id;
            break;
          }
        }

        // handle PartialTypes
        const partialTypes = item['Full/Am/Pm']?.trim();
        switch (partialTypes) {
          case 'Fullday':
            request.partialDay = RequestPartialTypes?.FULL_DAY;
            break;
          case 'AM':
            request.partialDay = RequestPartialTypes?.MORNING;
            break;
          case 'PM':
            request.partialDay = RequestPartialTypes?.AFTERNOON;
            break;
          default:
            break;
        }

        // find status
        let status = '';
        status = item['status']?.trim();
        switch (status) {
          case 'APPROVED':
            request.status = RequestStatuses?.APPROVED;
            break;
          case 'REJECTED':
            request.status = RequestStatuses?.REJECTED;
            break;
          default:
            request.status = RequestStatuses?.REVIEWED;
        }

        const createdAtString = item['Time Stamp'];
        const createdAt = new Date(createdAtString);
        if (createdAt && createdAtString) {
          request.createdAt = createdAt;
        }

        //Get id leader
        if (leaderId) {
          request.conformerId = leaderId;
        }

        request.userId = userId;
        request.startAt = startAt;
        request.endAt = endAt;
        request.type = RequestTypes?.LEAVE;
        request.days = numberLeave;
        request.projectId = dailyLeaveId;
        request.createdAt = item['Time Stamp'];
        request.content = item['Reason For Leave']?.trim();
        const reason = item['Type Of Leave']?.trim()?.toLocaleLowerCase();
        let reasonLeaveCode = '';
        switch (reason) {
          case 'Annual leave (Nghỉ Phép)'.toLocaleLowerCase():
            reasonLeaveCode = ReasonLeaveCodes?.ANNUAL_LEAVE;
            break;
          case 'annual leaave (Nghỉ Phép)'.toLocaleLowerCase():
            reasonLeaveCode = ReasonLeaveCodes?.ANNUAL_LEAVE;
            break;
          case 'Compensative leave (Nghỉ bù OT)'.toLocaleLowerCase():
            reasonLeaveCode = ReasonLeaveCodes?.COMPENSATIVE_LEAVE;
            break;
          case 'Leave without pay (Nghỉ không lương)'.toLocaleLowerCase():
            reasonLeaveCode = ReasonLeaveCodes?.WITHOUT_PAY_LEAVE;
            break;
          case 'Sick leave (Illness or Injury) - Nghỉ ốm có giấy của bệnh Viện'.toLocaleLowerCase():
            reasonLeaveCode = ReasonLeaveCodes?.SICK_LEAVE;
            break;
          case 'Vacation leave (Nghỉ mát(3d))'.toLocaleLowerCase():
            reasonLeaveCode = ReasonLeaveCodes?.VACATION_LEAVE;
            break;
          case 'Maternity leave (Nghỉ chăm con < 3t ốm (20d))'.toLocaleLowerCase():
            reasonLeaveCode = ReasonLeaveCodes?.LESS_THAN_THREE_AGE_MATERNITY_LEAVE;
            break;
          case 'Engagement leave (Nghỉ kết hôn(3d))'.toLocaleLowerCase():
            reasonLeaveCode = ReasonLeaveCodes?.ENGAGEMENT_LEAVE;
            break;
          case 'Maternity leave (Nghỉ chăm con 3-7t ốm (15d))'.toLocaleLowerCase():
            reasonLeaveCode = ReasonLeaveCodes?.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE;
            break;
          default:
            break;
        }

        let reasonTitle = '';
        for (const reasonData of reasonsInData) {
          if (reasonLeaveCode && reasonData?.code === reasonLeaveCode) {
            request.reasonId = reasonData?.id;
            reasonTitle = reasonData?.title;
            break;
          }
        }
        request.title = account + '-' + reasonTitle;

        // check reqeust have database
        let haveRequest = false;
        if (userId) {
          for (const requestItem of requestsInData) {
            if (
              userId === requestItem?.userId &&
              startAt.getTime() == requestItem?.startAt?.getTime() &&
              endAt.getTime() == requestItem?.endAt?.getTime() &&
              numberLeave == requestItem?.days
            ) {
              haveRequest = true;
              break;
            }
          }
        }

        let duplicate = false;
        listRequestLeaves.forEach(v => {
          const duplicateAccount = userId === v?.userId;
          const duplicateLeaveDate = startAt?.getTime() >= v?.startAt?.getTime() && startAt?.getTime() <= v?.endAt?.getTime();
          if (duplicateAccount && duplicateLeaveDate) {
            duplicate = true;
          }
        })

        if (!haveRequest && userId && !duplicate) {
          listRequestLeaves.push(request);
        }
      }
    });

    // tính số ngày nghỉ phép còn lại. ot còn lại
    for (const user of usersInData) {
      let offDays = user?.offDays;
      let offOtDays = user?.offOtDays;
      for (const request of listRequestLeaves) {
        if (
          user?.id === request?.userId &&
          reasonsInDataAnnual?.id === request?.reasonId &&
          request?.status === RequestStatuses?.APPROVED
        ) {
          offDays = offDays - request?.days;
        }
        if (
          user?.id === request?.userId &&
          reasonsInDataCompensative?.id === request?.reasonId &&
          request?.status === RequestStatuses?.APPROVED
        ) {
          offOtDays = offOtDays - request?.days;
        }
      }
      await this.userRepository.save({ ...user, offDays: offDays, offOtDays: offOtDays });
    }

    // Save to database
    return this.requestRepository.save(listRequestLeaves);
  }

  async uploadFileLeaveExcel(file: Express.Multer.File) {
    const fileExt = path.extname(file.originalname);
    if ((!['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype)) || (fileExt !== '.xlsx')) {
      return false;
    }
    let XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    const data = XLSX.utils.sheet_to_json(ws, {
      header: 1,
      raw: false,
    });
    // Get data from database to compare
    const projectInData = await this.projectRepository.find({ title: 'DAILY_LEAVE' });
    const dailyLeaveId = projectInData[0]?.id;
    const usersInData = await this.userRepository.find({ where: { isActive: true } });
    const requestsInData = await this.requestRepository.find({ type: 'LEAVE' });
    const reasonsInData = await this.reasonService.find();
    const reasonsInDataAnnual = await this.reasonService.findOne({ code: 'ANNUAL_LEAVE' });
    const reasonsInDataCompensative = await this.reasonService.findOne({ code: 'COMPENSATIVE_LEAVE' });

    // handle request from excel
    const listRequestLeaves: uploadRequestsExcelTODO[] = [];
    data.forEach(item => {
      const request: uploadRequestsExcelTODO = new uploadRequestsExcelTODO();
      const account = item[0]?.trim()?.toLocaleLowerCase();
      if (account && account !== 'account') {

        // find id user
        let userId = '';
        for (const user of usersInData) {
          if (user?.username?.toLocaleLowerCase() === account?.toLocaleLowerCase() && user?.id) {
            userId = user?.id;
            break;
          }
        }
        const [day, month, year] = item[2].split("/");
        const startAt = new Date(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10));
        const endAt = new Date(parseInt(year, 10), parseInt(month, 10) - 1, parseInt(day, 10));
        endAt.setHours(23); endAt.setMinutes(59);
        request.userId = userId;
        request.startAt = startAt;
        request.endAt = endAt;
        request.type = RequestTypes?.LEAVE;
        request.days = parseFloat(item[1]);
        request.projectId = dailyLeaveId;
        request.status = RequestStatuses.APPROVED;
        request.content = "Log bù request";
        request.title = account + '-' + "Nghỉ phép";
        request.reasonId = reasonsInDataAnnual?.id;
        if (userId) {
          listRequestLeaves.push(request);
        }
      }
    });
    let listUserUpdate = [];

    for (const user of usersInData) {
      let isUpdate = false;
      let offDays = user?.offDays;
      for (const request of listRequestLeaves) {
        if (
          user?.id === request?.userId &&
          reasonsInDataAnnual?.id === request?.reasonId &&
          request?.status === RequestStatuses?.APPROVED
        ) {
          offDays = offDays - request?.days;
          isUpdate = true;
        }
      }
      if (isUpdate) {
        listUserUpdate.push({ ...user, offDays: offDays });
        await this.userRepository.save({ ...user, offDays: offDays });
      }
    }
    return this.requestRepository.save(listRequestLeaves);
  }

  __isSameDay(dateLeft: Date, dateRight: Date) {
    return (getYear(dateLeft) === getYear(dateRight)
      && getMonth(dateLeft) === getMonth(dateRight)
      && getDate(dateLeft) === getDate(dateRight))
  }

  isDuplicateOT(listOT: RequestEntity[], date: Date) {
    let isDuplicate = false;
    for (const item of listOT) {
      if (this.__isSameDay(item?.startAt, date) || this.__isSameDay(item?.endAt, date)) {
        isDuplicate = true;
        break;
      }
    }
    return isDuplicate;
  }

  async uploadFileOTExcel(userIdentity: UserIdentity, file: Express.Multer.File) {
    const fileExt = path.extname(file.originalname);
    if ((!['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype)) || (fileExt !== '.xlsx')) {
      return false;
    }
    let XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    const data = XLSX.utils.sheet_to_json(ws, {
      header: 1,
      raw: false,
    });
    const currentDate = new Date(); currentDate.setMonth(8);
    const currentDateStart = new Date(); currentDateStart.setMonth(0);
    const currentDateEnd = new Date(); currentDateEnd.setMonth(6);
    const startDate = startOfMonth(currentDateStart);
    const endDate = endOfMonth(currentDateEnd); endDate.setHours(23), endDate.setMinutes(59);
    const requestOTDeletes = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThan(endDate),
        type: RequestTypes.OT
      },
      relations: ['reason', 'project']
    });
    const idRequestOTDeletes = requestOTDeletes.map(r => { return r?.id });

    for (const requestDelete of requestOTDeletes) {
      await this.requestRepository.softDelete({
        id: In(idRequestOTDeletes),
      });
    }

    const otInData = await this.requestRepository.find({ type: 'OT' });
    const projectInData = await this.projectRepository.find();
    const userInData = await this.userRepository.find();
    const reasonInData = await this.reasonService.find();
    const reasonInDataOT1 = await this.reasonService.findOne({ code: 'OT1_OT' })
    const holiday = await this.holidayRepository.find();

    const listOTs: AdminCreateOT[] = [];

    const FinanceAndAdmin = ['IT', 'Admin', 'Finance'];

    data.map(item => {
      if (!(item[0] === 'Account' || item[2] === 'Dept')) {

        const ot: AdminCreateOT = new AdminCreateOT();
        let account = '';
        let userId = '';
        account = item[0]?.trim().toLocaleLowerCase();
        if (account) {
          userId = userInData.find(v => v?.username?.toLocaleLowerCase() === account.toLocaleLowerCase())?.id;
          const listUserOT = otInData.filter(v => v?.userId === userId && v?.status === RequestStatuses.APPROVED)
          //find id project
          const projectCode = item[1]?.trim();
          if (projectCode) {
            const isFiance = FinanceAndAdmin.includes(projectCode);
            ot.projectId = isFiance ? projectInData.find(v => v?.code === 'Finance&admin')?.id
              : projectInData.find(v => v?.code?.toUpperCase() === projectCode?.toUpperCase())?.id;
          }
          ot.content = "Log bù OT";
          ot.partialDay = RequestOtPartialTypes.DAYTIME;
          ot.type = RequestTypes.OT;
          ot.status = RequestStatuses.APPROVED;
          ot.reasonId = reasonInDataOT1?.id;
          const listNumber = item[5];
          const [stringMonth, stringYear] = listNumber.split('-');
          const month = months.find(v => v?.name === stringMonth)?.month - 1;
          const year = parseInt('20' + stringYear, 10);
          for (let i = 8; i < 39; i++) {
            const isOT = parseFloat(item[i]);
            if (item[i]) {
              let currentDate = new Date(year, month, i - 7, 0, 0, 0);
              const startAt = new Date(currentDate?.getTime() + 3600000 * 8.5);
              const endAt = new Date(startAt?.getTime() + 3600000 * isOT * 8);
              const isDuplicate = this.isDuplicateOT(listUserOT, startAt);
              ot.days = parseFloat(item[i]);
              ot.hours = parseFloat((item[i] * 8).toString());
              if (!isDuplicate && userId) {
                ot.startAt = startAt;
                ot.endAt = endAt;
                ot.userId = userId;
                listOTs.push({ ...ot });
              }
            }
          }
        }
      }
    });
    let listCheck = []
    const promises = listOTs.map(ot => {
      this.requestRepository.save(ot);
    })

    const totalBatch = Math.ceil(promises.length / 100)
    for (let i = 0; i < totalBatch; i++) {
      const batch = promises.splice(0, 100)
      await Promise.all(batch)
    }

    // await this.requestRepository.save(listOTs);
    return true
  }

  // import file OT excel
  async startUploadFileOTExcel(userIdentity: UserIdentity, file: Express.Multer.File) {
    const fileExt = path.extname(file.originalname);
    if (
      !['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype)
    ) {
      return false;
    }

    if (fileExt !== '.xlsx') return false;

    let XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    const data = XLSX.utils.sheet_to_json(ws, {
      // header: 1,
      raw: false,
      // dateNF: 'mm-dd-yyyy',
    });

    const getOT = this.requestRepository.find({ type: 'OT' });
    const oTInData = await getOT;
    const getDataProject = this.projectRepository.find();
    const projectInData = await getDataProject;
    const getDataUser = this.userRepository.find();
    const usersInData = await getDataUser;
    const reasonsInData = await this.reasonService.find();
    const reasonsInDataOT1 = await this.reasonService.findOne({ code: 'OT1_OT' });
    const holiday = await this.holidayRepository.find();


    const listOTs: AdminCreateOT[] = [];

    data.map(item => {
      const ot: AdminCreateOT = new AdminCreateOT();
      let account = '';
      account = item['Account']?.toLocaleLowerCase().trim();

      if (account) {
        let userId = '';
        for (const user of usersInData) {
          if (user.username === account?.toLocaleLowerCase()) {
            userId = user.id;
            break;
          }
        }

        const listNumber = item['Date']?.split('/');
        const month = parseInt(listNumber[0], 10) - 1;
        const day = parseInt(listNumber[1], 10) + 1;
        const year = parseInt('20' + listNumber[2], 10);
        let startAt = new Date(year, month, day);
        const hourOt = parseFloat(item['Actual Time\r\n(h)']);
        // status
        const status = item['Status']?.trim();
        if (status === 'Approved for Actual') {
          ot.status = RequestStatuses?.APPROVED;
        } else {
          ot.status = RequestStatuses?.PENDING;
        }

        //find id project
        const projectCode = item['Code dự án']?.trim();
        for (const project of projectInData) {
          if (project?.code === projectCode) {
            // set Project id
            ot.projectId = project?.id;
            break;
          }
        }

        const usernamePM = item['Approved By']?.toLocaleLowerCase()?.trim();
        for (const user of usersInData) {
          if (usernamePM == user?.username) {
            ot.conformerId = user?.id;
            break;
          }
        }

        ot.userId = userId;
        ot.type = RequestTypes?.OT;
        startAt = new Date(startAt?.getTime() + 3600000 * 8.5);
        ot.startAt = startAt;
        const endAt = new Date(startAt?.getTime() + 3600000 * hourOt);
        let haveRequest = false;
        if (userId) {
          for (const requestItem of oTInData) {
            if (
              userId === requestItem?.userId &&
              startAt.getTime() == requestItem?.startAt?.getTime() &&
              endAt.getTime() == requestItem?.endAt?.getTime()
            ) {
              haveRequest = true;
              break;
            }
          }
        }

        if (hourOt) {
          ot.endAt = endAt;
          ot.hours = hourOt;
        }

        const reason = item['Reason for OT']?.trim();
        if (reason) {
          ot.content = reason + '. ' + item['Note'];
        }

        let reasonTitle;
        if (reason === 'KH request OT') {
          reasonTitle = this.__checkTypeClientRequestOtOnHoliday(holiday, startAt, endAt);
          if (!reasonTitle) reasonTitle = ReasonOTCodes?.CLIENT_1_OT;
        } else {
          reasonTitle = this.__checkTypeCompanyRequestOtOnHoliday(holiday, startAt, endAt);
          if (!reasonTitle) reasonTitle = ReasonOTCodes?.OT1;
        }

        for (const item of reasonsInData) {
          if (reasonTitle === item?.code && item?.id) {
            ot.reasonId = item?.id;
          }
        }

        //caculate ot day.
        const dayOts = hourOt / STANDARD_WORKING_HOURS;
        const reasonOt = ReasonOTConfigs.find(item => {
          return item.customCode === reasonTitle
        });

        if (dayOts && reasonOt?.days && reasonTitle) {
          ot.days = parseFloat((dayOts * reasonOt.days).toFixed(2));
        }
        // push to array
        if (userId && !haveRequest) {
          listOTs.push(ot);
        }
      }
    });

    for (const user of usersInData) {
      let offOtDays = user?.offOtDays;
      for (const ot of listOTs) {
        if (
          user.id === ot?.userId &&
          ot.reasonId === reasonsInDataOT1?.id &&
          ot.status === RequestStatuses?.APPROVED
        ) {
          offOtDays = parseFloat((offOtDays + ot.hours / STANDARD_WORKING_HOURS).toFixed(2));
        }
      }
      await this.userRepository.save({ ...user, offOtDays: offOtDays });
    }
    this.requestRepository.save(listOTs);
    return true;
  }

  async __refreshOffDaysOrOffOtDaysForUser(reason: ReasonEntity, user: UserEntity, request: RequestEntity) {
    // refresh off days for the user
    if (reason && reason?.code && reason?.code === ReasonLeaveCodes.ANNUAL_LEAVE && request?.status === RequestStatuses.APPROVED) {
      const offDays = user?.offDays + request?.days;
      await this.userRepository.save({ id: user?.id, offDays });
    }

    // refresh off ot days for the user
    if (reason && reason?.code && reason?.code === ReasonLeaveCodes.COMPENSATIVE_LEAVE && request?.status === RequestStatuses.APPROVED) {
      const offOtDays = user?.offOtDays + request?.days;
      await this.userRepository.save({ id: user?.id, offOtDays });
    }

    // refresh compensation off days for the user
    if (reason && reason?.code && reason?.code === ReasonLeaveCodes.ANNUAL_RESERVE_LEAVE && request?.status === RequestStatuses.APPROVED) {
      const reserveOffDays = user?.reserveOffDays + request?.days;
      await this.userRepository.save({ id: user?.id, reserveOffDays });
    }

    // refresh compensation off ot days for the user
    if (reason && reason?.code && reason?.code === ReasonLeaveCodes.COMPENSATIVE_RESERVE_LEAVE && request?.status === RequestStatuses.APPROVED) {
      const reserveOffOtDays = user?.reserveOffOtDays + request?.days;
      await this.userRepository.save({ id: user?.id, reserveOffOtDays });
    }
  }

  async delete(id?: string) {
    const request = await this.repo.findOne({ where: { id } });
    if (!request) throw new CBadRequestException(ErrorMessages.CAN_NOT_FOUND_REQUEST);
    if (request?.type === RequestTypes.OT) throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_TYPE);

    const user = await this.userRepository.findOne({ where: { id: request?.userId } });
    const reason = await this.reasonService.findOne({ where: { id: request?.reasonId } });

    await this.__refreshOffDaysOrOffOtDaysForUser(reason, user, request);
    await this.repo.softDelete(request?.id);
  }

  async exportExcelOT(sheet: Worksheet) {
    const currentDate = new Date(); currentDate.setMonth(8);
    const currentDateStart = new Date(); currentDateStart.setMonth(0);
    const currentDateEnd = new Date(); currentDateEnd.setMonth(6);
    const startDate = startOfMonth(currentDateStart);
    const endDate = endOfMonth(currentDateEnd); endDate.setHours(23), endDate.setMinutes(59);
    const users = await this.userRepository.find();
    const projects = await this.projectRepository.find();
    const timeKeepings = await this.timeKeepingRepository.find({
      where: {
        inAt: MoreThanOrEqual(startDate),
        outAt: LessThanOrEqual(endDate),
      }
    });
    const otRequests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThan(endDate),
        type: RequestTypes.OT
      },
      relations: ['reason', 'project']
    });

    sheet.columns = [
      { header: 'Account', key: 'account' },
      { header: 'Dự án', key: 'project' },
      { header: 'Quản lý dự án', key: 'pm' },
      { header: 'Trạng thái', key: 'status' },
      { header: 'Type', key: 'type' },
      { header: 'Thời gian bắt đầu', key: 'startAt' },
      { header: 'Thời gian kết thúc', key: 'endAt' },
      { header: 'Số tiếng', key: 'hours' },
      { header: 'Số công', key: 'works' },
      { header: 'CheckIn', key: 'checkIn' },
      { header: 'CheckOut', key: 'checkOut' },

    ];
    sheet.getColumn(1).width = 20;
    sheet.getColumn(2).width = 20;
    sheet.getColumn(3).width = 15;
    sheet.getColumn(4).width = 15;
    sheet.getColumn(5).width = 25;
    sheet.getColumn(6).width = 25;
    sheet.getColumn(7).width = 25;
    sheet.getColumn(8).width = 10;
    sheet.getColumn(9).width = 10;
    sheet.getColumn(10).width = 20;
    sheet.getColumn(11).width = 20;
    const _newRow = (account: string, project: string, pm: string, status: string, type: string, startAt: string, endAt: string, hours: number, works: number, checkIn: string, checkOut: string) => ({ account, project, pm, status, type, startAt, endAt, hours, works, checkIn, checkOut });
    let rows = [];
    otRequests.forEach(request => {
      const account = users.find(v => v?.id === request?.userId)?.username;
      const pm = users.find(v => v?.id === request?.conformerId)?.username;
      const project = projects.find(v => v?.id === request?.projectId)?.code;
      const userTimeKeeping = timeKeepings?.filter(v => v?.userId === request?.userId);
      let checkIn = '';
      let checkOut = '';
      if (userTimeKeeping) {
        userTimeKeeping.forEach(timeKeeping => {
          const dateKeeping = (timeKeeping?.inAt) ? timeKeeping.inAt : timeKeeping.outAt;
          const isHasKeeping = (dateKeeping && request?.startAt && (this.__isSameDay(new Date(dateKeeping), new Date(request?.startAt))));
          if (isHasKeeping) {
            checkIn = (timeKeeping?.inAt) ? format(timeKeeping?.inAt, 'dd/MM/yyyy HH:mm:ss') : '';
            checkOut = (timeKeeping?.outAt) ? format(timeKeeping?.outAt, 'dd/MM/yyyy HH:mm:ss') : '';
          }
        })
      }
      const type = request?.reason?.title + " - " + request?.reason?.code;
      const startAt = format(request?.startAt, 'dd/MM/yyyy HH:mm');
      const endAt = format(request?.endAt, 'dd/MM/yyyy HH:mm');
      rows.push(_newRow(account, project, pm, request?.status, type, startAt, endAt, request?.hours, request?.days, checkIn, checkOut));
    })
    rows.sort((row1, row2) => (row1.account >= row2?.account ? 1 : -1));
    sheet.addRows(rows);
  }

  async exportExcelLeave(sheet: Worksheet, currentDate: Date) {
    const startDate = startOfMonth(currentDate); startDate.setHours(0); startDate.setMinutes(0); startDate.setSeconds(0);
    const endDate = endOfMonth(currentDate); endDate.setHours(23); endDate.setMinutes(59); endDate.setSeconds(59);
    const users = await this.userRepository.find();
    const projects = await this.projectRepository.find();
    const leaveRequests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThanOrEqual(endDate),
        type: RequestTypes.LEAVE,
        status: RequestStatuses.APPROVED,
      },
      relations: ['reason', 'project']
    });

    sheet.columns = [
      { header: 'Account', key: 'account' },
      { header: 'Dự án', key: 'project' },
      { header: 'Trạng thái', key: 'status' },
      { header: 'Kiểu yêu cầu', key: 'reason' },
      { header: 'Thời gian bắt đầu', key: 'startAt' },
      { header: 'Thời gian kết thúc', key: 'endAt' },
      { header: 'Ngày nghỉ', key: 'days' },
    ];
    sheet.getColumn(1).width = 20;
    sheet.getColumn(2).width = 20;
    sheet.getColumn(3).width = 20;
    sheet.getColumn(4).width = 30;
    sheet.getColumn(5).width = 20;
    sheet.getColumn(6).width = 20;
    sheet.getColumn(7).width = 20;

    const _newRow = (account: string, project: string, status: string, reason: string, startAt: string, endAt: string, days: number) => ({ account, project, status, reason, startAt, endAt, days });
    let rows = [];
    users.forEach(user => {
      const userAnnualLeaves = leaveRequests.filter(r => r?.userId === user?.id);
      if (userAnnualLeaves && userAnnualLeaves.length > 0) {
        for (const userAnnualLeave of userAnnualLeaves) {
          rows.push(_newRow(user?.username, userAnnualLeave?.project?.code, userAnnualLeave?.status, userAnnualLeave?.reason?.content, format(userAnnualLeave?.startAt, 'dd/MM/yyyy'), format(userAnnualLeave?.endAt, 'dd/MM/yyyy'), userAnnualLeave?.days));
        }
      }
    })
    rows.sort((row1, row2) => (row1.account >= row2?.account ? 1 : -1));
    sheet.addRows(rows);
  }

  async getReportOffDayAndLeaveRequestUser(payload: any) {
    const currentDate = new Date();
    const yearReport = new Date(payload?.year || '');
    const listUserProject = await this.userProjectRepository.find({ where: payload?.project ? { projectId: payload?.project } : {} });
    const listUser = await this.userRepository.find({ where: { isActive: true }, relations: ['department'] });
    const contractHistories = await this.contractHistoryRepository.find({ where: { isActive: true } })
    const request = await this.requestRepository.find({
      where: {
        type: RequestTypes.LEAVE,
        status: RequestStatuses.APPROVED,
        startAt: MoreThanOrEqual(startOfYear(yearReport)),
        endAt: LessThanOrEqual(endOfYear(yearReport))
      },
      relations: ['reason', 'project']
    })
    let mapUserProject = new Map();
    for (const userProject of listUserProject) {
      mapUserProject.set(`${userProject?.userId}`, userProject);
    }
    const users = listUser.filter(user => (
      (!payload?.username || user?.username?.toLocaleLowerCase().search(payload?.username.toLocaleLowerCase()) !== -1) &&
      (!payload?.department || user?.department?.code === payload?.department) &&
      (!payload?.project || mapUserProject.get(user?.id))
    ))
    const data = [];
    let sumRemainOffDays = 0;
    let sumLeaveDay = 0;
    let sumOffDay = 0;
    let sumAnnualLeaveDay = 0;
    users.forEach(user => {
      const { id, username, offDays, fullname, department } = user;
      let remainOffDays = 0;
      let totalLeaveDay = 0;
      let totalOffDay = 0;
      let totalAnnualLeaveDay = 0;
      request.filter(v => v?.userId === id).forEach(rq => {
        if (rq?.reason?.code === ReasonTypeLeaveCodes.ANNUAL_LEAVE) totalAnnualLeaveDay += rq?.days;
        if (rq?.reason?.code !== ReasonTypeLeaveCodes.WORK_FOR_HOME_LEAVE) totalLeaveDay += rq?.days;
      })
      if (yearReport.getFullYear() < currentDate.getFullYear()) {
        remainOffDays = this._getRemainOffDay(user, contractHistories, totalAnnualLeaveDay, yearReport)
      } else if (yearReport.getFullYear() === currentDate.getFullYear()) {
        remainOffDays = offDays;
      }
      totalOffDay = totalAnnualLeaveDay + remainOffDays;
      data.push({ id, username, totalOffDay, totalAnnualLeaveDay, totalLeaveDay, remainOffDays, user: { id, username, fullname, department } });
      sumOffDay += totalOffDay;
      sumRemainOffDays += remainOffDays;
      sumLeaveDay += totalLeaveDay;
      sumAnnualLeaveDay += totalAnnualLeaveDay;
    })
    return { data, sumAnnualLeaveDay, sumLeaveDay, sumOffDay, sumRemainOffDays };
  }

  _getRemainOffDay(user: UserEntity, contracts: ContractHistoryEntity[], totalLeaveDays: number, date: Date) {
    let totalCurrentOffDays = 0;
    const userContracts = contracts.filter(c => c?.username === user?.username);
    if (userContracts && userContracts.length > 0) {
      const isOfficialStaff = userContracts.find(v => v?.status === StatusContract.OFFICIAL_STAFF);
      for (let i = 0; i <= 11; i++) {
        const isPlusOffDay = this._isPlusOffDay(userContracts, i, date);
        totalCurrentOffDays = (isPlusOffDay && isOfficialStaff) ? totalCurrentOffDays + 1 : totalCurrentOffDays;
      }
    }
    const remainOffDays = totalCurrentOffDays - totalLeaveDays;
    return remainOffDays;
  }

  _isPlusOffDay(userContracts: ContractHistoryEntity[], month: number, date: Date) {
    date.setMonth(month); date.setDate(15); date.setHours(22);
    for (const contract of userContracts) {
      if ((contract?.startAt.getTime() <= date.getTime() && !contract?.endAt) ||
        (contract?.startAt.getTime() <= date.getTime() && contract?.endAt.getTime() >= date.getTime())) {
        return true;
      }
    }
    return false;
  }

  async download(res: Response, date: string) {
    const currentDate = new Date(date);
    const book = new Workbook();

    console.time('process => Leave');
    const sheet = book.addWorksheet('Sheet Leave Request');
    await this.exportExcelLeave(sheet, currentDate);
    console.timeEnd('process => Leave');

    const filename = `${currentDate.getMonth() + 1}_${currentDate.getFullYear()}_leave_request.xlsx`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=' + filename,
    });
    await book.xlsx.write(res);
    res.end();
  }

  async exportExcelOTRequest(sheet: Worksheet, startDate: Date, endDate: Date) {
    const users = await this.userRepository.find({ withDeleted: true });
    const projects = await this.projectRepository.find();

    const requests = await this.requestRepository.find({
      where: {
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThan(endDate),
        type: RequestTypes.OT
      },
      relations: ['reason', 'project']
    });

    const otRequests = requests.filter(r => r?.reason?.code && [ReasonOTCodes.OT1.toString(), ReasonOTCodes.OT2.toString(), ReasonOTCodes.OT3.toString()].includes(r?.reason?.code));

    sheet.columns = [
      { header: 'Account', key: 'account' },
      { header: 'Dự án', key: 'project' },
      { header: 'Quản lý dự án', key: 'pm' },
      { header: 'Trạng thái', key: 'status' },
      { header: 'Type', key: 'type' },
      { header: 'Thời gian bắt đầu', key: 'startAt' },
      { header: 'Thời gian kết thúc', key: 'endAt' },
      { header: 'Số tiếng', key: 'hours' },
      { header: 'Số công', key: 'works' },

    ];
    sheet.getColumn(1).width = 20;
    sheet.getColumn(2).width = 20;
    sheet.getColumn(3).width = 15;
    sheet.getColumn(4).width = 15;
    sheet.getColumn(5).width = 25;
    sheet.getColumn(6).width = 25;
    sheet.getColumn(7).width = 25;
    sheet.getColumn(8).width = 10;
    sheet.getColumn(9).width = 10;

    const _newRow = (account: string, project: string, pm: string, status: string, type: string, startAt: string, endAt: string, hours: number, works: number) => ({ account, project, pm, status, type, startAt, endAt, hours, works });
    let rows = [];
    requests.forEach(request => {
      const account = users.find(v => v?.id === request?.userId)?.username;
      const pm = users.find(v => v?.id === request?.conformerId)?.username;
      const project = projects.find(v => v?.id === request?.projectId)?.code;
      const type = request?.reason?.title + " - " + request?.reason?.code;
      const startAt = format(request?.startAt, 'dd/MM/yyyy HH:mm');
      const endAt = format(request?.endAt, 'dd/MM/yyyy HH:mm');
      rows.push(_newRow(account, project, pm, request?.status, type, startAt, endAt, request?.hours, request?.days));
    })
    rows.sort((row1, row2) => (row1.account >= row2?.account ? 1 : -1));
    sheet.addRows(rows);
  }

  async downloadExcelOT(res: Response, date: string) {
    const currentDate = new Date(date || '');
    const book = new Workbook();
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate);

    console.time('process => OT');
    const sheet = book.addWorksheet('Sheet OT Request');
    await this.exportExcelOTRequest(sheet, startDate, endDate);
    console.timeEnd('process => OT');

    const filename = `${currentDate.getMonth() + 1}_${currentDate.getFullYear()}_ot_request.xlsx`;
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename=' + filename,
    });
    await book.xlsx.write(res);
    res.end();
  }

  async sumOTDaysUser(params: any) {
    const currentDate = (params?.startAt) ? new Date(params.startAt) : new Date();
    const startDate = startOfMonth(currentDate);
    const endDate = endOfMonth(currentDate);
    const listUser = await this.userRepository.find({ relations: ['department'] });
    const listProject = await this.projectRepository.find({ select: ['id', 'code'] });
    let mapProject = new Map();
    for (const project of listProject) {
      mapProject.set(`${project?.id}`, project)
    }
    const listRequest = await this.requestRepository.find({
      where: {
        type: RequestTypes.OT,
        status: RequestStatuses.APPROVED,
        startAt: MoreThanOrEqual(startDate),
        endAt: LessThanOrEqual(endDate),
      }
    })

    const users = listUser.filter(u => {
      if (params?.department && !params?.username) return u?.department?.code === params.department;
      if (!params?.department && params?.username) return u?.username?.toLocaleLowerCase().search(params.username.toLocaleLowerCase()) !== -1;
      if (params.department && params.username) {
        return (u?.department?.code === params.department && u?.username?.toLocaleLowerCase().search(params.username.toLocaleLowerCase()) !== -1)
      }
      return u;
    })
    const requests = listRequest.filter(r => {
      if (params?.project) return r?.projectId === params.project;
      return r;
    })
    let data = [];
    users.forEach(user => {
      let totalOT = 0;
      let totalTime = 0;
      let isHaveOT = false;
      let projects: any = [];
      requests.forEach(request => {
        if (request?.userId === user?.id && !projects.find(p => p?.id === request?.projectId)) {
          projects.push(mapProject.get(request?.projectId));
        }
        if (request?.userId === user?.id) {
          totalOT = parseFloat((totalOT + request?.days).toFixed(4));
          totalTime = parseFloat((totalTime + request?.hours).toFixed(4))
          isHaveOT = true;
        }
      })
      if (isHaveOT) data.push({ userId: user?.id, user, totalOT, totalTime, projects })

    })
    return { data };
  }
}
