declare namespace API {

  type workHistory = {
    commissions?: number;
    description?: string;
    interest?: string;
    languages?:
    | {
      label?: string,
      value?: string,
      job?: string
    }[];
    level?: string;
    maxMoney?: number;
    minMoney?: number;
    number?: string | number;
    priority?: string;
    request?: string;
    skills?:
    | {
      label?: string,
      value?: string,
      job?: string,
    }[];
  }

  type JobListItem = {
    project: any;
    department: any;
    title?: string
    account?: string;
    code?: string;
    companyId?: string;
    departmentId?: string;
    jobHistories?: workHistory[];
    projectId?: string;
    vacancies?: string;
    commissions?: number;
    description?: string;
    interest?: string;
    languages?: string[];
    level?: string;
    maxMoney?: number;
    minMoney?: number;
    number?: string | number;
    priority?: string;
    request?: string;

    id: string;
    skills?:
    | string[]
    | {
      label?: string,
      value?: string,
      job?: string
    }[];
    codeJob?: string;
    name?: string;
    job_description?: string;
    creator?: string;
    jobSkills?: any;
    dateRange?: Array;
    status?:string;
  };

  type JobQueryParams = {
    id?: number;
    title?: string;
    projectId?: string;
    skillId?: any;
    code?: string;
    departmentId?: string;
    job_description?: string;
    creator?: string
    number?: number;
    status?: string;
    current?: number;
    pageSize?: number;
  };

  type JobList = {
    data?: JobListItem[];
    total?: number;
  };

  type JobCreateForm = {
    title?: string
    account?: string;
    code?: string;
    companyId?: string;
    departmentId?: string;
    jobHistory?: workHistory[];
    projectId?: string;
    vacancies?: string;
    commissions?: number;
    description?: string;
    interest?: string;
    languages?: string[];
    level?: string;
    maxMoney?: number;
    minMoney?: number;
    number?: string | number;
    priority?: string;
    request?: string;
    skills?: string[];
  }


}
