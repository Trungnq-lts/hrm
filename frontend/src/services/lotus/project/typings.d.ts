// @ts-ignore
/* eslint-disable */

declare namespace API {
  type ProjectListItem = {
    id?: string;
    title?: string;
    pmId?: string;
    saleId?: string;
    customerId?: string;
    status?: string;
    code?: string;
    description?: string;
    startAt?: string;
    endAt?: string;
    deletedAt?: string;
    updatedAt?: string;
    createdAt?: string;
    sale?: API.UserlinkProject;
    pm?: API.UserlinkProject;
    customer?: API.CustomerListItem;
    dateRange?: Array;
    userProjects?: UserProjectItem[];
    estimationEffort?: number;
    billableEffort?: number;
    contract?: string;
    departmentId?: string;
    hourOtInMonth?: number;
    totalEffort?: number;
    effortInMonth?: number;
  };

  type ProjectListItem = {
    id?: String;
    title?: string;
    pmId?: String;
    saleId?: String;
    customerId?:
    | string
    | {
      value: string;
      label: string;
    };
    status?: String;
    code?: String;
    description?: String;
    startAt?: String;
    endAt?: String;
    deletedAt?: String;
    updatedAt?: String;
    createdAt?: String;
    sale?: API.UserLinkProject;
    pm?: API.UserLinkProject;
    customer?: API.CustomerListItem;
    dateRange?: Array;
    userProjects?: UserProjectItem[];
    contract?: string;
    departmentId?: string;
  };

  type ProjectUpdate = {
    title?: string;
    description?: string;
    customerId?: string;
    status?: string;
    code?: string;
    startAt?: string;
    endAt?: string;
    pm?: { userId?: string; effort?: number };
    estimationEffort?: number;
    billableEffort?: number;
    contract?: string;
    departmentId?: string;
  };

  type UserProjectItem = {
    id: string;
    takeTime?: number;
    roleInProject?: string;
    startAt?: string;
    endAt?: string;
    userId?: string;
    projectId: string;
    username?: string;
    entryDate?: Date;
    allocations?: AllocationListItem[];
    pmId?: string;
    pm?: {
      id: string;
      username?: string;
    }
    status?: string;
    isEnable: boolean;
  };

  type ProjectList = {
    data?: ProjectListItem[];
    total?: number;
  };

  type AddMemberProject = {
    usersProjects:
    {
      userId?: string;
      effort?: number;
      status?: string;
    }[],

  };

  type AddMemberForm = {
    usersProjects: UserProjectItemForm[]
  };
  type UserProjectItemForm = {
    key: string;
    lable: string;
    value: string;
  }
  type User = {
    userId?:
    | string
    | {
      value: string;
      label: string;
    };
    roleInProject: string;
  };

  type ProjectQueryParams = {
    id?: String;
    title?: String;
    pmId?: String;
    pmUsername?: string;
    saleId?: String;
    status?: String;
    code?: String;
    description?: String;
    startAt?: String;
    endAt?: String;
    deletedAt?: String;
    updatedAt?: String;
    createdAt?: String;
    sale?: API.UserLinkProject;
    pm?: API.UserLinkProject;
    estimationEffort?: number;
    billableEffort?: number;
    customer?: API.CustomerListItem | string;
    current?: number;
    pageSize?: number;
    contract?: string;
    department?: string;
    timeFilter?: string;
    departmentId?: string;
    isMyProject?: string;
  };

  type ProjectCreateForm = {
    title?: String;
    description?: String;
    customerId?: String;
    code?: String;
    startAt?: String;
    endAt?: String;
    status?: String;
    dateRange?: Array;
    pm?: {};
    usersProjects?: UserProjectItem[];
    billableEffort?: number;
    estimationEffort?: number;
    contract?: string;
    departmentId?: string;
  };

  type ProjectUpdateForm = {
    title?: String;
    description?: String;
    customerId?: String;
    code?: String;
    startAt?: String;
    endAt?: String;
    status?: String;
    dateRange?: Array;
    usersProjects?: UserProjectItem[];
    pm?: {};
    contract?: string;
    departmentId?: string;
  };

  type ProjectLinkRequest = {
    code?: String;
    description?: String;
    endAt?: String;
    id?: String;
    startAt?: String;
    status?: String;
    title?: String;
  };
}
