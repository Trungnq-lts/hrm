// @ts-ignore
/* eslint-disable */

declare namespace API {
  type TimeKeepingListItem = {
    id?: string;
    userId?: string;
    inAt?: string;
    outAt?: string;
    username?: string;
    deletedAt?: string;
    updatedAt?: string;
    createdAt?: string;
    company?:string;
    department?:string;
  };


  type TimekeepingCreateForm = {
  
  };

  type TimeKeepingUpdate = {

  };

  type TimeKeepingList = {
    data?: TimeKeepingListItem[];
    total?: number;
  };

  type TimekeepingQueryParams = {
    id?: string;
    userId?: string;
    username?: string;
    company?:string;
    department?:string;
    inAt?: string;
    outAt?: string;
    deletedAt?: string;
    updatedAt?: string;
    createdAt?: string;
    current?: number;
    pageSize?: number;
  };

}
