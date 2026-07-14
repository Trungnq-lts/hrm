import { getIntl } from "umi";

const intl = getIntl();

export const PAGE_SIZE = 20;
export const PAGE_SIZE_FOR_NEW = 5;

export const productTypesOptions = [
  {
    label: 'SIM',
    value: 'SIM',
  },
  {
    label: 'WIFI',
    value: 'WIFI',
  },
];

export  enum DayOfWeek{
  SUN=0,
  MON=1,
  TUE=2,
  WED=3,
  THU=4,
  FRI=5,
  SAT=6
}

export const employeeReportsTabs = [
  {
    key: 'tab1',
    tab: intl.formatMessage({
      id: 'pages.user.employee.statistical.name',
      defaultMessage: 'Thống kê nhân sự',
    }),
  },
  {
    key: 'tab2',
    tab: intl.formatMessage({
      id: 'pages.user.employee.report.name',
      defaultMessage: 'Báo cáo nhân sự',
    }),
  },
];
export const monthInYear = [
  {
    month: 1,
    id: 'pages.common.jan'
  },
  {
    month: 2,
    id: 'pages.common.feb'
  },
  {
    month: 3,
    id: 'pages.common.mar'
  },
  {
    month: 4,
    id: 'pages.common.apr'
  },
  {
    month: 5,
    id: 'pages.common.may'
  },
  {
    month: 6,
    id: 'pages.common.jun'
  },
  {
    month: 7,
    id: 'pages.common.jul'
  },
  {
    month: 8,
    id: 'pages.common.aug'
  }, {
    month: 9,
    id: 'pages.common.sep'
  }
  ,
  {
    month: 10,
    id: 'pages.common.oct'
  }
  ,
  {
    month: 11,
    id: 'pages.common.nov'
  },
  {
    month: 12,
    id: 'pages.common.dec'
  }
]
