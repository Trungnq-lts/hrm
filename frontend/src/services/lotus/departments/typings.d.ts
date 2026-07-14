declare namespace API {
  type Department = {
    id?: string;
    name?: string;
    code?: string;
    users?:User[];
    createdAt?: string;
    updatedAt?: string;
    company?: API.Company;
    companyId?:string;
    totalEmployee?:number;
  };

  type DepartmentList = {
    data?: Department[];
    total?: number;
  };
  type DepartmentQueryParams = {
    id?: string;
    users?: API.User[];
    name?: string;
    code?: string;
    company?: API.Company;
    createdAt?: string;
    updatedAt?: string;
    current?: number;
    pageSize?: number;
  };
}
