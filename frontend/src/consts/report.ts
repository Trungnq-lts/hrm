export const DATE_FORMAT = 'DD-MM-YYYY';
export const FNS_FORMAT = 'dd-MM-yyyy'
export const DATE_FORMAT_YEAR = 'YYYY';
export const DATE_FORMAT_MONTH = 'MM-YYYY';
export const DATE_TIME_FORMAT = 'DD-MM-YYYY HH:mm:ss';
export const DATE_FORMAT_TIME_OT = 'DD-MM-YYYY HH:mm';
export const DEFAULT_HOUR = 7;
export const reportResourceViewMode = {
  overview: 'overview',
  detail: 'detail'
}

export const reportTypeTable = {
  department: 'department',
  project: 'project'
}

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

export const sheetResourceByProject = [
  { label: "STT", key: "no" },
  { label: "Dự án", key: "name" },
  { label: "Nhân sự", key: "personnel" },
  { label: "Xin nghỉ", key: "leaves" },
  { label: "OT", key: "ot" },
  { label: "Employee", key: "employee" },
  { label: "Contractor", key: "contractor" },
  { label: "Billable", key: "billable" },
  { label: "UnBillable", key: "unBillable" },
  { label: "Allocated", key: "allocated" },
  { label: "UnAllocated", key: "unAllocate" },
  { label: "EE", key: "ee" },
]

export const sheetResourceByDepartment = [
  { label: "Công ty", key: "company" },
  { label: "Phòng ban", key: "name" },
  { label: "Nhân sự", key: "personnel" },
  { label: "Xin nghỉ", key: "leaves" },
  { label: "OT", key: "ot" },
  { label: "Employee", key: "employee" },
  { label: "Contractor", key: "contractor" },
  { label: "Billable", key: "billable" },
  { label: "UnBillable", key: "unBillable" },
  { label: "Allocated", key: "allocated" },
  { label: "UnAllocated", key: "unAllocate" },
  { label: "EE", key: "ee" },
]

export const sheetResourceByDepartmentMonthByMonth = (label: string) => {
  return [
    { label: label, key: "month" },
    { label: "Phòng ban", key: "name" },
    { label: "Nhân sự", key: "personnel" },
    { label: "Xin nghỉ", key: "leaves" },
    { label: "OT", key: "ot" },
    { label: "Employee", key: "employee" },
    { label: "Contractor", key: "contractor" },
    { label: "Billable", key: "billable" },
    { label: "UnBillable", key: "unBillable" },
    { label: "Allocated", key: "allocated" },
    { label: "UnAllocated", key: "unAllocate" },
    { label: "EE", key: "ee" },
  ]
}
