import { ReasonTypeCodes } from '@Constant/reason-type';
import { ReasonTypeEntity } from '@/entities/reason-type.entity';

export const reasonTypes: ReasonTypeEntity[] = [
  {
    title: 'SICK LEAVE',
    content: 'SICK LEAVE',
    code: ReasonTypeCodes.SICK_LEAVE,
  },
  {
    title: 'ANNUAL LEAVE',
    content: 'ANNUAL LEAVE',
    code: ReasonTypeCodes.ANNUAL_LEAVE,
  },
  {
    title: 'COMPENSATIVE LEAVE',
    content: 'COMPENSATIVE LEAVE',
    code: ReasonTypeCodes.COMPENSATIVE_LEAVE,
  },
  {
    title: 'LEAVE WITHOUT PAY',
    content: 'LEAVE WITHOUT PAY',
    code: ReasonTypeCodes.WITHOUT_PAY_LEAVE,
  },
  {
    title: 'COMPASSIONATE LEAVE',
    content: 'COMPASSIONATE LEAVE',
    code: ReasonTypeCodes.COMPASSIONATE_LEAVE,
  },
  {
    title: 'ENGAGEMENT LEAVE',
    content: 'ENGAGEMENT LEAVE',
    code: ReasonTypeCodes.ENGAGEMENT_LEAVE,
  },
  {
    title: 'MATERNITY LEAVE',
    content: 'MATERNITY LEAVE',
    code: ReasonTypeCodes.MATERNITY_LEAVE,
  },
  {
    title: 'VACATION LEAVE',
    content: 'VACATION LEAVE',
    code: ReasonTypeCodes.VACATION_LEAVE,
  },
  {
    title: 'WORK FOR HOME LEAVE',
    content: 'WORK FOR HOME LEAVE',
    code: ReasonTypeCodes.WORK_FOR_HOME_LEAVE,
  },
  {
    title: 'OT CLIENT',
    content: 'OVERTIME CLIENT',
    code: ReasonTypeCodes.CLIENT_OT,
  },
  {
    title: 'OT COMPANY',
    content: 'OVERTIME COMPANY',
    code: ReasonTypeCodes.COMPANY_OT,
  },
  {
    title: 'ANNUAL RESERVE LEAVE',
    content: 'ANNUAL RESERVE LEAVE',
    code: ReasonTypeCodes.ANNUAL_RESERVE_LEAVE,
  },
  {
    title: 'COMPENSATIVE RESERVE LEAVE',
    content: 'COMPENSATIVE RESERVE LEAVE',
    code: ReasonTypeCodes.COMPENSATIVE_RESERVE_LEAVE,
  },
];
