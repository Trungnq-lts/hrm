// @ts-ignore
/* eslint-disable */

declare namespace API {
  type ReportSumOTListItem = {
    userId?: string;
    user?: API.UserListItem;
    totalOT?: number;
    totalTime?: number;
    projects?: API.ProjectListItem[];
  };

  type ReportSumOTParams = {
    username?: string;
    department?: string;
    project?: string;
    startAt?: string;
    current?: number;
  };

  type ReportOffDayListItem = {
    id?: string;
    username?: string;
    user?: API.UserListItem;
    totalOffDay?: number;
    totalAnnualLeaveDay?: number;
    totalLeaveDay?: number;
    remainOffDays?: number;
  };

  type ReportOffDayParams = {
    id?: string;
    username?: string;
    department?: string;
    project?: string;
    year?: string;
    current?: number;
  };

  type ResourceResponse = {
    projectId: string,
    leaves: string;
    ot: string;
    name: string;
    allocated: string;
    total: string;
    contractor: string;
    ee: string;
    employee: string;
    totalByRate: string;
    personnel:string;
    company:string;
    month?:number;
    unAllocate:string
  }
}
