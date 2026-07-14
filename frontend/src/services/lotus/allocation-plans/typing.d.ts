declare namespace API {
  type AllocationPlanItem = {
    id?:string;
    effort?:number;
    startAt?:string;
    endAt?:string;
    billable?:boolean;
    projectId?:string;
    userId?:string;
    createdAt?:Date;
    updatedAt?:Date;
    deletedAt?:Date;
    version?:number;
    status?:string;
    applicableAt?:Date;
    user?:API.User
    project?:API.Project
  }

  type UserProjectPlans={
    userId?:string;
    projectId?:string;
    username?:string;
    id?:string;
    roleInProject?:string;
    allocations?:AllocationListItem[]
  }

  type VersionItem = {
    version?:number;
    status?:string;
    allocations?:UserProjectItem[];
    id?:string;
    applicableAt?:string;
    createdAt?:string;
    updatedAt?:string;
    reason?:string;
  }
}
