// @ts-ignore
/* eslint-disable */

declare namespace API {
  type RequestListItem = {
    id?: string;
    userId?: string;
    user?: API.UserListItem;
    projectId?:
      | string
      | {
          label?: string;
          value?: string;
          userProjects?: API.UserProjectRequest[];
        };
    project?: API.ProjectListItem;
    conformerId?: string;
    conformer?: API.UserListItem;
    reasonId?:
      | string
      | {
          label?: string;
          value?: string;
        };
    reason?: API.ReasonLinkRequest;
    status?: string;
    title?: string;
    content?: string;
    code?: string;
    type?: string;
    hours?: number;
    days?: number;
    partialDay?: string;
    actualHours?: Number;
    startAt?: string;
    endAt?: string;
    deletedAt?: string;
    updatedAt?: string;
    createdAt?: string;
    dateRange?: Array;
    keepingRange?:Array;
    review?: boolean;
    listUserOT?:
      | string
      | {
          label: string;
          value: string;
        }[];
    files?: any;
    note?: string;
    alertTimeKeeping?:boolean;
    noteEditDay?: string;
  };

  type RequestList = {
    data?: RequestListItem[];
    total?: number;
  };
  type UserProjectRequest = {
    takeTime?: number;
    roleInProject?: string;
    startAt?: string;
    endAt?: string;
    userId?: string;
  };

  type RequestQueryParams = {
    id?: string;
    userId?: string;
    user?: API.UserLinkProject | string;
    projectId?: string;
    project?: API.ProjectLinkRequest | string;
    conformerId?: string;
    conformer?: API.UserLinkProject;
    status?: string;
    title?: string;
    content?: string;
    reasonId?: string;
    reason?: API.ReasonLinkRequest;
    hours?: Number;
    actualHours?: Number;
    state?: string;
    startAt?: string;
    endAt?: string;
    current?: number;
    pageSize?: number;
    username?:string;
    department?: string
  };

  type RequestCreateForm = {
    userId?: string;
    conformerId?: string;
    projectId?: string;
    reasonId?: string;
    title?: string;
    content?: string;
    type?: string;
    hours?: Number;
    partialDay?: string;
    actualHours?: Number;
    startAt?: string;
    endAt?: string;
    dateRange?: Array;
    keepingRange?:Array;
    review?: boolean;
    listUserOT?: UserID[];
    files?: any;
  };

  type RequestUpdateForm = {
    conformerId?: string;
    projectId?: string;
    reasonId?: string;
    title?: string;
    content?: string;
    type?: string;
    hours?: Number;
    partialDay?: string;
    actualHours?: Number;
    startAt?: string;
    endAt?: string;
    dateRange?: Array;
    keepingRange?:Array;
    review?: boolean;
    files?: any;
  };

  type RequestReview = {
    note?:string;
    listRequestId: RequestId[];
  }
  type RequestID = {
    id?: string;
  }
  type UserID = {
    userId?: string;
  };
}
