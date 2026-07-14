declare namespace API {
  type Days = {
    otDays?: number;
    workDays?: number;
    normalDays?: number;
    actualDays?: number;
  };

  type OffDays = {
    offOTDays?: number;
    notOnTimes?: number;
    remainingDays?: number;
    offDaysInMonth?: number;
  };

  type UserProjectList = {
    data?:UserProjectListItem[];
    total?:number;
  };
  type UserProjectListItem = {
    id?:string;
    projectId?:string;
    userId?:string;
    roleInProject?:string;
    project?:API.ProjectListItem;
    user?:API.UserListItem;
  }
  type UserProjectQueryParam = {
    title?:string;
    status?:string;
    current?: number;
    code?: string
  }
}
