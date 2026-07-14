declare namespace API {

  type InterviewListItem = {
    id?: string;
    cvId?: string;
    date?: string;
    type?: string;
    userId?: any;
    address?: string;
    interviewers?: any;
    position?: string;
    location?: string;
    link?: string;
    jobRequest?: any;
    job_requests_id?: string;
    status?: any;
    email?: string;
    cv?: any;
    mailCandidate?: string;
    contact?:string
  };

  type InterviewQueryParams = {
    id?: string;
    cvId?: string;
    date?: string;
    type?: string;
    userId?: any;
    address?: string;
    interviewers?: string;
    position?: string;
    location?: string;
    link?: string;
    current?: number;
    jobRequest?: any;
    status?: any;
    job_requests_id?: any;
    dateRange?: Array;
  };

  type InterviewList = {
    data?: InterviewListItem[];
    total?: number;
  };
  type InterviewCreateForm = {
    id?: string;
    cvId?: string;
    date?: string;
    type?: string;
    address?: string;
    userId?: string[];
    interviewer?: string[];
    position?: string;
    location?: string;
    link?: string;
    startAt?: string;
    endAt?: string;
    type?: string;
    current?: number;
    pageSize?: number;
    jobRequestId?: any;
    status?: string;
    email?: string;
    job_requests_id?: string;
    dateRange?: Array;
  }

  type InterviewUpdateListItem = {
    interviewers: string[];
    jobRequest: string;
    id?: string;
    cvId?: string;
    date?: string;
    type?: string;
    userId?: any;
    address?: string;
    interviewers?: string[];
    position?: string;
    location?: string;
    link?: string;
    jobRequest?: any;
    job_requests_id?: string;
    status?: any;
    email?: string;
    cv?: any;
    mailCandidate?: string;
    contact?:string
  };
}
