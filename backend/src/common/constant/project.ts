import { Teams, UserDepartment } from "./user";

export enum ProjectStatuses {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  CLOSED = 'CLOSED',
}

export enum ProjectCodes {
  LGT_DEV_PROCU = 'LGT_DEV_PROCU',
  B3E_DEV_2DEV = 'B3E_DEV_2DEV',
  VMO_BODY_AUTO = 'VMO_BODY_AUTO',
  SAVV_DEV_SD = 'SAVV_DEV_SD',
  AREN_BODY_CAD = 'AREN_BODY_CAD',
  KD_DEV_N2 = 'KD_DEV_N2',
  MEMID_DEV_MM12 = 'MEMID_DEV_MM12',
  UNIR_DEV_DBS = 'UNIR_DEV_DBS',
  PROCURATIO = 'PROCURATIO',
  DAILY_LEAVE = 'DAILY_LEAVE'
}

export enum RoleInProject {
  PM = 'PM',
  MEMBER = 'MEMBER',
}

export enum ContractProject {
  FIXED_PRICE = 'FIXED_PRICE',
  T_AND_M = 'T_&_M',
}

export const PROJECT_MANAGER_CODE = ['Manager (Hai)', 'Manager (Xuan)']
export const projectDailyCodes = ['Daily_Dev', 'DAILY_LEAVE', 'Daily_TestAuto', 'Daily_TestManual'];
export const projectDaily = {
  DailyDev: 'Daily_Dev',
  DailyLeave: 'DAILY_LEAVE',
  DailyTestAuto: 'Daily_TestAuto',
  DailyTestManual: 'Daily_TestManual',
  DailyHR: 'Daily_HR',
}

export const projectDepartmentCode ={
  IC : 'IC',
  FA	: 'Finance&admin',
  MKT	 : 'MKT',
  SALES : 'Sales',
}

export const listProjectDepartment = [
  { department : UserDepartment.IC, project: projectDepartmentCode.IC },
  { department : UserDepartment.FA, project: projectDepartmentCode.FA },
  { department : UserDepartment.MARKETING, project: projectDepartmentCode.MKT },
  { department : UserDepartment.SALES, project: projectDepartmentCode.SALES },
]

export const listProjectDailyDepartment = [
  { department: UserDepartment.IC, team: null, project: projectDepartmentCode.IC },
  { department: UserDepartment.FA, team: null, project: projectDepartmentCode.FA },
  { department: UserDepartment.MARKETING, team: null, project: projectDepartmentCode.MKT },
  { department: UserDepartment.SALES, team: null, project: projectDepartmentCode.SALES },
  { department: UserDepartment.DEV, team: null, project: projectDaily.DailyDev },
  { department: UserDepartment.HR, team: null, project: projectDaily.DailyHR },
  { department: UserDepartment.TEST, team: Teams.AUTOMATION, project: projectDaily.DailyTestAuto },
  { department: UserDepartment.TEST, team: Teams.MANUAL, project: projectDaily.DailyTestManual },
]

export enum ProjectHistoryTypes {
  INFORMATION = 'INFORMATION',
  CREATED = 'CREATED',
  DELETE = 'DELETE'
}
export const enum UserProjectStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
}
