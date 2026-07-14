import { EmailTypes } from "./email";

export enum TimekeepingErrorType {
  NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST = 'NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST',
  NOT_CHECK_IN = 'NOT_CHECK_IN',
  NOT_CHECK_OUT = 'NOT_CHECK_OUT',
  ABSENT_MORNING_AND_NOT_HAVE_LEAVE = 'ABSENT_MORNING_AND_NOT_HAVE_LEAVE',
  ABSENT_AFTERNOON_AND_NOT_HAVE_LEAVE = 'ABSENT_AFTERNOON_AND_NOT_HAVE_LEAVE',
  LATE_10AM_AND_SOON_15H30 = 'LATE_10AM_AND_SOON_15H30',
  LATE = 'LATE',
  SOON = 'SOON',
  SOON_15H30 = 'SOON_15H30',
  LATE_10AM = 'LATE_10AM',
}

export const TimekeepingErrorTimeType = [
  { errorType: TimekeepingErrorType.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST, timeType: 'DD-MM-YYYY' },
  { errorType: TimekeepingErrorType.NOT_CHECK_IN, timeType: 'DD-MM-YYYY' },
  { errorType: TimekeepingErrorType.NOT_CHECK_OUT, timeType: 'DD-MM-YYYY' },
  { errorType: TimekeepingErrorType.LATE, timeType: 'DD-MM-YYYY HH:mm:ss' },
  { errorType: TimekeepingErrorType.SOON, timeType: 'DD-MM-YYYY HH:mm:ss' },
  { errorType: TimekeepingErrorType.SOON_15H30, timeType: 'DD-MM-YYYY HH:mm:ss' },
  { errorType: TimekeepingErrorType.LATE_10AM, timeType: 'DD-MM-YYYY HH:mm:ss' },
]

export const TimekeepingErrorTypeSelect = [
  { value: TimekeepingErrorType.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST, text: 'Vắng và không có leave request', status: TimekeepingErrorType.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST },
  { value: TimekeepingErrorType.NOT_CHECK_IN, text: 'Không check in', status: TimekeepingErrorType.NOT_CHECK_IN },
  { value: TimekeepingErrorType.NOT_CHECK_OUT, text: 'Không check out', status: TimekeepingErrorType.NOT_CHECK_OUT },
  { value: TimekeepingErrorType.LATE, text: 'Đi muộn', status: TimekeepingErrorType.LATE },
  { value: TimekeepingErrorType.SOON, text: 'Về sớm', status: TimekeepingErrorType.SOON },
  { value: TimekeepingErrorType.SOON_15H30, text: 'Về sớm trước 15h30', status: TimekeepingErrorType.SOON_15H30 },
  { value: TimekeepingErrorType.LATE_10AM, text: 'Đi muộn sau 10h', status: TimekeepingErrorType.LATE_10AM },
]

export enum TimekeepingErrorStatus {
  IGNORE = 'IGNORE',
  PENDING = 'PENDING',
  CONFIRM = 'CONFIRM',
  REJECTED = 'REJECTED',
  RECORD = 'RECORD',
}

export const TimekeepingErrorStatusSelect = [
  { value: TimekeepingErrorStatus.IGNORE, text: TimekeepingErrorStatus.IGNORE, status: TimekeepingErrorStatus.IGNORE },
  { value: TimekeepingErrorStatus.PENDING, text: TimekeepingErrorStatus.PENDING, status: TimekeepingErrorStatus.PENDING },
  { value: TimekeepingErrorStatus.CONFIRM, text: TimekeepingErrorStatus.CONFIRM, status: TimekeepingErrorStatus.CONFIRM },
  { value: TimekeepingErrorStatus.REJECTED, text: TimekeepingErrorStatus.REJECTED, status: TimekeepingErrorStatus.REJECTED },
  { value: TimekeepingErrorStatus.RECORD, text: TimekeepingErrorStatus.RECORD, status: TimekeepingErrorStatus.RECORD },
]

export const MultipleTimeKeeping  = 'MultipleTimeKeeping';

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
export const TimekeepingErrorReasonLabel = [
  { label: 'Lỗi vi phạm (không có lý do)', value: TimekeepingErrorReason.VIOLATION_WITHOUT_REASON },
  { label: 'Đã xin phép leader hoặc vì lí do công việc', value: TimekeepingErrorReason.LEADER_CONFIRM_FOR_WORK_REASON },
  { label: 'Quên chấm vân tay', value: TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT },
  { label: 'Nghỉ nửa ngày ( Nhân viên tạo bổ sung ngày nghỉ này lên hệ thống )', value: TimekeepingErrorReason.OFF_HALF_DAY },
  { label: 'Nghỉ 1 ngày ( Nhân viên tạo bổ sung ngày nghỉ này lên hệ thống )', value: TimekeepingErrorReason.OFF_FULL_DAY },
  { label: 'Đến sau 10h hoặc về trước 15h30 ( Yêu cầu nhân viên tạo bổ sung nghỉ 1/2 ngày cho lỗi vi phạm này )', value: TimekeepingErrorReason.LATE_10AM_OR_SOON_15H30 },
  { label: 'Vì lí do công việc', value: TimekeepingErrorReason.WORK_REASON },
  { label: 'Làm việc tại 1 địa điểm khác ngoài văn phòng', value: TimekeepingErrorReason.ONSITE },
]
export const TimekeepingErrorReasonRadio = [
  { 
    key: TimekeepingErrorType.LATE,
    value: TimekeepingErrorReasonLabel.filter(v => [TimekeepingErrorReason.VIOLATION_WITHOUT_REASON,TimekeepingErrorReason.LEADER_CONFIRM_FOR_WORK_REASON].includes(v.value))
  },
  { 
    key: TimekeepingErrorType.SOON,
    value: TimekeepingErrorReasonLabel.filter(v => [TimekeepingErrorReason.VIOLATION_WITHOUT_REASON,TimekeepingErrorReason.LEADER_CONFIRM_FOR_WORK_REASON].includes(v.value))
  },
  { 
    key: TimekeepingErrorType.LATE_10AM,
    value: TimekeepingErrorReasonLabel.filter(v => [TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT,TimekeepingErrorReason.OFF_HALF_DAY,TimekeepingErrorReason.LATE_10AM_OR_SOON_15H30,TimekeepingErrorReason.WORK_REASON].includes(v.value))
  },
  { 
    key: TimekeepingErrorType.SOON_15H30,
    value: TimekeepingErrorReasonLabel.filter(v => [TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT,TimekeepingErrorReason.OFF_HALF_DAY,TimekeepingErrorReason.LATE_10AM_OR_SOON_15H30,TimekeepingErrorReason.WORK_REASON].includes(v.value))
  },
  { 
    key: TimekeepingErrorType.NOT_CHECK_IN,
    value: TimekeepingErrorReasonLabel.filter(v => [TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT,TimekeepingErrorReason.OFF_HALF_DAY,TimekeepingErrorReason.OFF_FULL_DAY].includes(v.value))
  },
  { 
    key: TimekeepingErrorType.NOT_CHECK_OUT,
    value: TimekeepingErrorReasonLabel.filter(v => [TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT,TimekeepingErrorReason.OFF_HALF_DAY,TimekeepingErrorReason.OFF_FULL_DAY].includes(v.value))
  },
  { 
    key: TimekeepingErrorType.NOT_TIMEKEEPING_AND_CREATE_LEAVE_REQUEST,
    value: TimekeepingErrorReasonLabel.filter(v => [TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT,TimekeepingErrorReason.OFF_HALF_DAY,TimekeepingErrorReason.OFF_FULL_DAY,TimekeepingErrorReason.ONSITE].includes(v.value))
  },
]

export const TimekeepingErrorEmailType = [
  { label: 'Mail báo số lỗi vi phạm giờ làm', value: EmailTypes.REPORT_TIMEKEEPING_ERROR },
  { label: 'Mail nhắc số lỗi vi phạm chưa được confirm', value: EmailTypes.REMIND_NOT_CONFIRM_TIMEKEEPING_ERROR },
  { label: 'Mail chốt số lỗi vi phạm trong tháng', value: EmailTypes.CLOSE_THE_NUMBER_TIMEKEEPING_ERROR },
]

export const ListReasonLeaderConfirm = [
  TimekeepingErrorReason.LEADER_CONFIRM_FOR_WORK_REASON,
  TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT,
  TimekeepingErrorReason.WORK_REASON,
  TimekeepingErrorReason.ONSITE,
]