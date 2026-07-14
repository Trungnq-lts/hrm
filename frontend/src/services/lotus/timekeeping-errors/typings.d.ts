// @ts-ignore
/* eslint-disable */

declare namespace API {
  type TimeKeepingErrorListItem = {
    id?: string;
    enroll?: string;
    type?:
    | string
    | {
      value?:string;
      label?:string;
    };
    username?: string;
    userId?: string;
    time?: Date;
    reason?: string;
    manager?:
    | string
    | {
      value?: string;
      label?: string;
    };
    leaderConfirm?:string;
    adminNote?:string;
    content?: string;
    deletedAt?: string;
    updatedAt?: string;
    createdAt?: string;
    companyId?:
    | string
    | {
      value?:string;
      label?:string;
    };
    department:any;
    user: any;
    requestTime?: any;
  };
    
  type TimeKeepingErrorList = {
    data?: TimeKeepingErrorListItem[];
    total?: number;
  };

  type TimekeepingErrorQueryParams = {
    id?: string;
    enroll?: string;
    type?: string;
    username?: string;
    userId?: string;
    time?: string;
    manager?:
    | string
    | {
      value?: string;
      label?: string;
    };    
    reason?: string;
    leaderConfirm?:string;
    adminNote?:string;
    leaderNote?:string;
    deletedAt?: string;
    updatedAt?: string;
    createdAt?: string;
    current?: number;
    pageSize?: number;
    companyId?:
    | string
    | {
      value?:string;
      label?:string;
    };
    department?: any;
    inAt?: string;
  };

  type TimeKeepingErrorUpdateForm = {
    type?:
    | string
    | {
      value?:string;
      label?:string;
    };
    username?: string;
    time?: Date;
    reason?: string;
    manager?:
    | string
    | {
      value?: string;
      label?: string;
    };    
    leaderConfirm?:string;
    adminNote?:string;
    leaderNote?:string;
    content?: string;
    deletedAt?: string;
    updatedAt?: string;
    createdAt?: string;
  };

  type TimekeepingErrorId = {
    id?: string;
  }
  
  type MultipleTimekeepingError = {
    listTimekeepingErrorId?: TimekeepingErrorId[];
  }
  
  type TimeKeepingErrorCreateListItem = {
    id?:| string
    | {
      value?: string;
      label?: string;
    };
    enroll?: string;
    type?: string;
    username?: string;
    userId?: string;
    time?: Date | undefined;
    reason?: string;
    manager?:
    | string
    | {
      value?: string;
      label?: string;
    };
    leaderConfirm?:string;
    adminConfirm?:string;
    adminNote?:string;
    deletedAt?: string;
    updatedAt?: string;
    createdAt?: string;
    companyId?:
    | string
    | {
      value?:string;
      label?:string;
    };
    department:any;
  };

  type TimekeepingErrorEmail = {
    date?: string;
    note?: string;
    type?:
    | string
    | {
      value?: string;
      label?: string;
    };  
  }
  type TimeLimit = {
    date?: string;
    dateCloseTimekeeping?: string;
    dateCloseUpdateReasonTimekeeping?: string;
  }

}
