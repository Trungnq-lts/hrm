export const MAX_HOUR_OT = 9;
export const MIN_HOUR_OT = 0;
export const START_NIGHT_HOUR = 22;
export const END_NIGHT_HOUR = 6;
export const MIDNIGHT = 0;
export const TIME_START_LEAVE_REQUEST_MORNING = 8;
export const TIME_START_LEAVE_REQUEST_AFTERNOON = 13;
export const AFTER_TEN_AM = 10;
export const BEFORE_FIFTEEN_THIRDTY_PM = 15;
export const LUNCH_BREAK = 12;
export const LEAVE_HALF_DAY = 0.5;
export const LEAVE_FULL_DAY = 1;

export enum RequestStatuses {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  REVIEWED = 'REVIEWED',
}

export enum RequestTypes {
  LEAVE = 'LEAVE',
  OT = 'OT',
}

export enum RequestPartialTypes {
  MORNING = 'MORNING',
  AFTERNOON = 'AFTERNOON',
  FULL_DAY = 'FULL_DAY',
}

export enum RequestOtPartialTypes {
  DAYTIME = 'DAYTIME',
  NIGHT = 'NIGHT',
}

export enum OtRequestFrom {
  COMPANY_OT = 'COMPANY_OT',
  CLIENT_OT = 'CLIENT_OT',
}

export enum RequestTimeKeepingTypes {
  CONFIRM = 'CONFIRM',
  REJECT = 'REJECT',
  PENDING = 'PENDING'
}

export const TimeFormat = {
  LEAVE:'dd-MM-yyyy',
  OT:'dd-MM-yyyy HH:mm'
}