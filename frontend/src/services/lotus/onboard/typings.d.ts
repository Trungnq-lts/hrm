declare namespace API {
    type OnBoardListItem = {
      id?: string;
      username?: string;
      name?: string;
      code?: string;
      email?: string;
      phone?: string | number;
      evaluate?: string;
      status?: string;
      action?: string;
      cvId?: string | { label: string, value: string, };
      cv?:API.CvListItem;
      roundResult?: API.CvCreateRoundResult[];
      jobName?:string;
      startAt?:Date;
      endAt?:Date;
      probationary?:string;
    }
  
    type OnBoardList = {
      data?: OnBoardListItem[];
      total?: number;
    }
  
    type OnBoardQueryParams = {
      username?: string;
      name?: string;
      code?: string;
      email?: string;
      phone?: string | number;
      deletedAt?: String;
      updatedAt?: String;
      createdAt?: String;
      importer?: String;
      current?: number;
      pageSize?: number;
      startAt?:Date;
      endAt?:Date;
      probationary?:string;
    }
  }