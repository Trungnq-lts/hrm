// @ts-ignore
/* eslint-disable */

declare namespace API {
  type AllocationListItem = {
    id?: string;
    workDays?: number;
    actualDays?: number;
    otDays?: number;
    effort?: number;
    startAt?: Date;
    endAt?: Date;
    projectId?: string;
    userId?: string;
    createAt?: Date;
    updatedAt?: Date;
    project?: Project;
    user?: User;
    dateRange?: Array;
    billable?: boolean;
    applicableAt?: Date;
    version?:number;
    status?:string;
  };

  type Project = {
    id?: string;
    title?: string;
    customerId?: null;
    status?: string;
    code?: string;
    description?: string;
    startAt?: Date;
    endAt?: Date;
    deletedAt?: Date;
    updatedAt?: Date;
    company?: string;
    companyId?: string;
    department?: API.Department;
    estimationEffort?: number;
    billableEffort?: number;
    versions?:any[]
  };

  type User = {
    id?: string;
    username: ?string;
    email?: string;
    isActive?: boolean;
    position?: string;
  };

  type AllocationList = {
    data?: AllocationListItem[];
    total?: number;
  };

  type AllocationQueryParams = {
    projectId?: string;
    userId?: string;
    departmentId?: string;
    workDays?: number;
    actualDays?: number;
    otDays?: number;
    effort?: number;
    startAt?: Date;
    endAt?: Date;
    createAt?: Date;
    updatedAt?: Date;
    project?: {
      id?: string;
      title?: string;
      customerId?: null;
      status?: string;
      code?: string;
      description?: string;
      startAt?: Date;
      endAt?: Date;
      deletedAt?: Date;
      updatedAt?: Date;
    };
    user?: {
      id?: string;
      username: ?string;
      email?: string;
      isActive?: boolean;
      position?: string;
    };
    department?: {
      id?: string;
      name?: string;
      code?: string;
      company?: API.Company;
    }
    current?: number;
    pageSize?: number;
  };

  type AllocationCreateForm = {
    projectId?: string;
    userId?: string;
    workDays?: number;
    actualDays?: number;
    otDays?: number;
    effort?: number;
    startAt?: Date;
    endAt?: Date;
    dateRange?: Array;
    billable?: Array;
    versionId?:string;
  };

  type AllocationUpdateForm = {
    projectId?: string;
    userId?: string;
    workDays?: number;
    actualDays?: number;
    otDays?: number;
    effort?: number;
    startAt?: string;
    endAt?: string;
    dateRange?: Array;
    billable?: Array;
  };

  export type DayAllocation = {
    day?: number;
    effort?: number;
    requests?: API.RequestListItem[];
  };

  export type LeaveAndOt = {
    type?: string;
    allocate?: DayAllocation[];
  }

  export type ProjectAllocations = {
    project?: string;
    projectId?:string;
    allocate?: DayAllocation[];
    leaves?: LeaveAndOt[];
    ots?: LeaveAndOt[];
    isDaily?:boolean
  };

  export type UserAllocation = {
    unbill?: boolean;
    userId?: string;
    username?: string;
    projectAllocation?: ProjectAllocations[];
    leaveNotAllocate?:any;
    projectOt?: ProjectAllocations[];
    month?: number;
    year?: number;
    days?: number;
    lever?: string;
    rate?: string;
  };
  export type UserAllocationParam = {
    month?: number | string;
    pageSize?: number;
    current?: number;
    keyword?: string;
    username?: string;
    project?: string;
    status?: string;
    department?: string;
    viewMode?:string;
    company?:string;
    contractType?:string;
  };
}
