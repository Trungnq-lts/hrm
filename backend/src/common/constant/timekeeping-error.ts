import { RequestPartialTypes } from "./request";
import { StatusContract } from "./type-employee";

export enum TimekeepingError {
  NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST = 'NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST',
  NOT_CHECK_IN = 'NOT_CHECK_IN',
  NOT_CHECK_OUT = 'NOT_CHECK_OUT',
  ABSENT_MORNING_AND_NOT_HAVE_LEAVE = 'ABSENT_MORNING_AND_NOT_HAVE_LEAVE',
  ABSENT_AFTERNOON_AND_NOT_HAVE_LEAVE = 'ABSENT_AFTERNOON_AND_NOT_HAVE_LEAVE',
  LATE_10AM_AND_SOON_15H30 = 'LATE_10AM_AND_SOON_15H30',
  LATE = "LATE",
  SOON = "SOON",
  SOON_15H30 = 'SOON_15H30',
  LATE_10AM = 'LATE_10AM',
}

export enum TimekeepingErrorStatus {
  IGNORE = 'IGNORE',
  PENDING = 'PENDING',
  CONFIRM = 'CONFIRM',
  REJECTED = 'REJECTED',
  RECORD = 'RECORD',
}
export const TimekeepingErrorRequestContent = 'Auto create by admin'
export const TimekeepingErrorRequestTitle = 'Auto create because has errorTimekeeping'

export enum TimekeepingErrorReason {
  VIOLATION_WITHOUT_REASON = 'VIOLATION_WITHOUT_REASON',
  LEADER_CONFIRM_FOR_WORK_REASON = 'LEADER_CONFIRM_FOR_WORK_REASON',
  FORGOT_FINGERPRINT_DOT = 'FORGOT_FINGERPRINT_DOT',
  OFF_HALF_DAY = 'OFF_HALF_DAY',
  LATE_10AM_OR_SOON_15H30 = 'LATE_10AM_OR_SOON_15H30',
  OFF_FULL_DAY = 'OFF_FULL_DAY',
  WORK_REASON = 'WORK_REASON',
  ONSITE = 'ONSITE',
}

export const ListReasonLeaderConfirm = [
  TimekeepingErrorReason.LEADER_CONFIRM_FOR_WORK_REASON,
  TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT,
  TimekeepingErrorReason.WORK_REASON,
  TimekeepingErrorReason.ONSITE,
]

export const DefaultLunchTime = 1;

export const DATE_CLOSE_TIMEKEEPING = 'DATE_CLOSE_TIMEKEEPING';
export const DATE_CLOSE_UPDATE_REASON_TIMEKEEPING = 'DATE_CLOSE_UPDATE_REASON_TIMEKEEPING';
export const LIST_REQUEST_ERROR_TIMEKEEPING = 'LIST_REQUEST_ERROR_TIMEKEEPING';

export const ListTimekeepingErrorPartialDay = [
  { type: TimekeepingError.LATE, partialDay: RequestPartialTypes.MORNING },
  { type: TimekeepingError.SOON, partialDay: RequestPartialTypes.AFTERNOON },
  { type: TimekeepingError.LATE_10AM, partialDay: RequestPartialTypes.MORNING },
  { type: TimekeepingError.SOON_15H30, partialDay: RequestPartialTypes.AFTERNOON },
  { type: TimekeepingError.NOT_CHECK_IN, partialDay: RequestPartialTypes.MORNING },
  { type: TimekeepingError.NOT_CHECK_OUT, partialDay: RequestPartialTypes.AFTERNOON },
  { type: TimekeepingError.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST, partialDay: RequestPartialTypes.FULL_DAY },
]

export const START_HOURS_AT_MORNING_WORK = 8;
export const START_MINUTES_AT_MORNING_WORK = 45;
export const END_HOURS_AT_MORNING_WORK = 12;
export const START_HOURS_AT_AFTERNOON_WORK = 13;
export const END_HOURS_AT_AFTERNOON_WORK = 17;
export const END_MINUTES_AT_AFTERNOON_WORK = 30;

export const TypeUserTimekeepingError = [
  {contractStatus: StatusContract.COLLABORATORS, type:'Cộng tác viên'},
  {contractStatus: StatusContract.OFFICIAL_STAFF, type:'Nhân viên chính thức'},
  {contractStatus: StatusContract.PROBATIONARY_STAFF, type:'Nhân viên thử việc'},
]