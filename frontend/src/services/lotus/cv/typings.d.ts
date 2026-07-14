declare namespace API {
  type WorkHistory = {
    id?: string;
    companyName?: string;
    note?: string;
    group?: string;
    startWorkDay?: Date;
    entryDate?: Date;
  }
  type CvCreateForm = {
    code?: string;
    create_date?: Date;
    name?: string;
    birthday?: string;
    birth_day?: string;
    birth_month?: string;
    birth_year?: string;
    importer?: string;
    phone?: string;
    email?: string;
    position?: string;
    job?: string;
    level?: string;
    skills?: string[];
    origin?: string;
    referral?: string;
    workHistory?: WorkHistory[];
    cvs?: any;
    importer?: string;
    certificaties?: any;
    note?: string;
    cvHistory?: WorkHistory[];
    status?: string;
  }
  type CvListItem = {
    [x: string]: any;
    map(arg0: (interview: Interview) => Date): unknown;
    id?: string;
    code?: string;
    create_date?: Date;
    username?: string;
    name?: string;
    birthday?: string;
    birth_day?: string;
    birth_month?: string;
    birth_year?: string;
    importer?: string;
    phone?: string;
    email?: string;
    position?: string;
    status?: string;
    job?:
    | string
    | {
      label?: string,
      value?: string
    };
    level?:
    | string
    | {
      label?: string,
      value?: string
    };
    skills?:
    | string[]
    | {
      label?: string,
      value?: string,
      job?: string,
    }[];
    origin?:
    | string
    | {
      label?: string,
      value?: string
    };
    referral?:
    | string
    | {
      label?: string,
      value?: string
    };
    jobRequestId?:string;
    workHistory?: WorkHistory[];
    cvs?: any;
    certificaties?: any;
    note?: string;
    importer?: string;
    cvSkills?: CvSkill[];
    cvHistory?: WorkHistory[];
    link_contact?: string;
    link_cv?: string;
    cvIds?:string
    jobRequestId?:string;
  }
  type CvList = {
    data?: CvListItem[];
    total?: number;
  }
  type CvSkill = {
    id?: string;
    code?: string;
    cvId?: string;
    skillId?: string;
  }
  type CVQueryParams = {
    id?: stringing;
    name?: string;
    level?: string;
    phone?: string;
    email?: string;
    position?: string;
    job?: string;
    note?: string;
    deletedAt?: String;
    updatedAt?: String;
    createdAt?: String;
    importer?: String;
    current?: number;
    pageSize?: number;
    code?: any;
    status?: string;
    skills?: string[];
  }
  type Evaluate = {
    id: string,
    name: string,
    code: string,
  }
  type Interview = {
    id: string,
    status: string,
    description: string,
    userId: string,
    interviewId: string,
    cvId: string,
    createdAt: string,
    updatedDate: string,
    deletedAt: string | null,
    date:number,
  }
  type CvCreateRoundResult = {
    status?: string;
    description?: string;
    interview?: string;
    cv?: string;
    evaluates: {
      evaluateTypeId: string;
      score: number;
    }[];
    candidateId?: string;
  }
  type CvRoundResultResponse = {
    id: string,
    username: string,
    status: string,
    description: string,
    date: string,
  }[];
  type CvListID = {
    id?: string;
    name?:string;
    code?:string;
    jobRequestId:string;
  }
}