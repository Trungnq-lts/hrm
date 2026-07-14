import { ReasonTypeCodes } from '@Constant/reason-type';
import { ReasonCodes, ReasonLeaveCodes } from '@Constant/reason';

export const ReasonLeaveConfigs = [
  {
    title: 'Nghỉ ốm có giấy của bệnh viện',
    content: 'Nghỉ ốm có giấy của bệnh viện',
    rootCode: ReasonTypeCodes.SICK_LEAVE,
    customCode: ReasonTypeCodes.SICK_LEAVE,
    limitDays: 0,
  },
  {
    title: 'Nghỉ Phép',
    content: 'Nghỉ Phép',
    rootCode: ReasonTypeCodes.ANNUAL_LEAVE,
    customCode: ReasonTypeCodes.ANNUAL_LEAVE,
    limitDays: 0,
  },
  {
    title: 'Nghỉ bù OT',
    content: 'Nghỉ bù OT',
    rootCode: ReasonTypeCodes.COMPENSATIVE_LEAVE,
    customCode: ReasonTypeCodes.COMPENSATIVE_LEAVE,
    limitDays: 0,
  },
  {
    title: 'Nghỉ không lương (Tối đa 30 ngày)',
    content: 'Nghỉ không lương (Tối đa 30 ngày)',
    rootCode: ReasonTypeCodes.WITHOUT_PAY_LEAVE,
    customCode: ReasonTypeCodes.WITHOUT_PAY_LEAVE,
    limitDays: 30,
  },
  {
    title: 'Nghỉ tang (1-3 ngày)',
    content: 'Nghỉ tang (1-3 ngày)',
    rootCode: ReasonTypeCodes.COMPASSIONATE_LEAVE,
    customCode: ReasonTypeCodes.COMPASSIONATE_LEAVE,
    limitDays: 3,
  },
  {
    title: 'Nghỉ kết hôn (3 ngày)',
    content: 'Nghỉ kết hôn (3 ngày)',
    rootCode: ReasonTypeCodes.ENGAGEMENT_LEAVE,
    customCode: ReasonTypeCodes.ENGAGEMENT_LEAVE,
    limitDays: 3,
  },
  {
    title: 'Nghỉ chăm con ốm < 3 tuổi (20 ngày)',
    content: 'Nghỉ chăm con ốm < 3 tuổi (20 ngày)',
    rootCode: ReasonTypeCodes.MATERNITY_LEAVE,
    customCode: ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE,
    limitDays: 20,
  },
  {
    title: 'Nghỉ chăm con ốm 3 - 7 tuổi (15 ngày)',
    content: 'Nghỉ chăm con ốm 3 - 7 tuổi (15 ngày)',
    rootCode: ReasonTypeCodes.MATERNITY_LEAVE,
    customCode: ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE,
    limitDays: 15,
  },
  {
    title: 'Nghỉ hưởng chế độ thai sản',
    content: 'Nghỉ hưởng chế độ thai sản',
    rootCode: ReasonTypeCodes.MATERNITY_LEAVE,
    customCode: ReasonLeaveCodes.MATERNITY_LEAVE,
    limitDays: 0,
  },
  {
    title: 'Nghỉ mát (3 ngày)',
    content: 'Nghỉ mát (3 ngày)',
    rootCode: ReasonTypeCodes.VACATION_LEAVE,
    customCode: ReasonTypeCodes.VACATION_LEAVE,
    limitDays: 3,
  },
  {
    title: 'Làm việc tại nhà',
    content: 'Làm việc tại nhà',
    rootCode: ReasonTypeCodes.WORK_FOR_HOME_LEAVE,
    customCode: ReasonTypeCodes.WORK_FOR_HOME_LEAVE,
    limitDays: 0,
  },
  {
    title: 'Nghỉ Phép (Tính vào ngày phép được bảo lưu)',
    content: 'Nghỉ Phép (Tính vào ngày phép được bảo lưu)',
    rootCode: ReasonTypeCodes.ANNUAL_RESERVE_LEAVE,
    customCode: ReasonTypeCodes.ANNUAL_RESERVE_LEAVE,
    limitDays: 0,
  },
  {
    title: 'Nghỉ bù OT (Tính vào ngày nghỉ được bảo lưu)',
    content: 'Nghỉ bù OT (Tính vào ngày nghỉ được bảo lưu)',
    rootCode: ReasonTypeCodes.COMPENSATIVE_RESERVE_LEAVE,
    customCode: ReasonTypeCodes.COMPENSATIVE_RESERVE_LEAVE,
    limitDays: 0,
  },
];

export const ReasonOTConfigs = [
  {
    title: 'OVERTIME 1',
    content: 'COMPANY OT',
    rootCode: ReasonTypeCodes.COMPANY_OT,
    customCode: ReasonCodes.OT1,
    ofOTDays: 1,
    days: 1.5,
  },
  {
    title: 'OVERTIME 2',
    content: 'COMPANY OT',
    rootCode: ReasonTypeCodes.COMPANY_OT,
    customCode: ReasonCodes.OT2,
    ofOTDays: 1,
    days: 2,
  },
  {
    title: 'OVERTIME 3',
    content: 'COMPANY OT',
    rootCode: ReasonTypeCodes.COMPANY_OT,
    customCode: ReasonCodes.OT3,
    ofOTDays: 1,
    days: 3,
  },
  {
    title: 'OVERTIME 1',
    content: 'CLIENT OT',
    rootCode: ReasonTypeCodes.CLIENT_OT,
    customCode: ReasonCodes.CLIENT_1_OT,
    ofOTDays: 0,
    days: 1.5,
  },
  {
    title: 'OVERTIME 2',
    content: 'CLIENT OT',
    rootCode: ReasonTypeCodes.CLIENT_OT,
    customCode: ReasonCodes.CLIENT_2_OT,
    ofOTDays: 0,
    days: 2,
  },
  {
    title: 'OVERTIME 3',
    content: 'CLIENT OT',
    rootCode: ReasonTypeCodes.CLIENT_OT,
    customCode: ReasonCodes.CLIENT_3_OT,
    ofOTDays: 0,
    days: 3,
  },
];

export const ReasonOTOnPartialDayConfigs = [
  {
    partialDay: 'NIGHT',
    days: 0.5,
  },
  {
    partialDay: 'DAYTIME',
    days: 0,
  },
];

export const ReasonConfigs = [...ReasonLeaveConfigs, ...ReasonOTConfigs];
