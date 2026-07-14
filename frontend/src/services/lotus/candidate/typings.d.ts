declare namespace API {

  type CandidateListItem = {
    cv?: {
      id?:string;
      name?:string;
      phone?: string;
      email?: string;
      position? : string;
    }
    name?: string;
    id?: string;
    cvId?: string;
    jobRequestId?: string;
    status?: string;
    jobRequestName: string;
    jobRequestId:string;
    cvIds?:
    | string
    | {
      label: string;
      value: string;
    }[];
  };

  type CandidateQueryParams = {
    id?: string;
    cvId?: string;
    jobRequestId?: string;
    status?: string;
    current?: number;
    pageSize?: number;
  };

  type CandidateList = {
    data?: CandidateListItem[];
    total?: number;
  };

  type CandidateCreateForm = {
    jobRequestId?: String;
    cvIds?: value[];
  }
}
