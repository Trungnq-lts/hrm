// @ts-ignore
/* eslint-disable */

declare namespace API {
  type ProjectHistoryListItem = {
    id?: string;
    projectId?: string;
    userId?: string;
    type?: string;
    data?: string;
    project: API.ProjectHistory;
    user: API.User;
    createdAt?: string;
  };

  type ProjectHistory = {
    id?: string;
    title?: string;
    pmId?: string;
    pm?: API.User;
    saleId?: string;
    customerId?: string;
    customer?: API.CustomerListItem;
    status?: string;
    code?: string;
    description?: string;
    startAt?: string;
    endAt?: string;
    deletedAt?: string;
    updatedAt?: string;
    createdAt?: string;
    sale?: API.UserlinkProject;
    dateRange?: Array;
    userProjects?: UserProjectItem[];
    estimationEffort?: number;
    billableEffort?: number;
    contract?: string;
    departmentId?: string;
    department: API.Department;
    hourOtInMonth?: number;
    totalEffort?: number;
    effortInMonth?: number;
  };
}