
declare namespace API {
  type TeamItem = {
    id?: string;
    name?: string;
    title?: string;
    departmentId?: string;
    creattAt?: Date;
    department?: string;
    company?: string;
  }

  type FormCreateTeam = {
    name?: string;
    title?: string;
    departmentId?: string;
  }

  type  TeamQueryParams = {
    name?: string;
    title?: string;
    departmentId?: string;
    companyId?: string;
    current?: number;
    pageSize?: number;
  }

  type TeamAPI = {
    data?: TeamItem[];
    total?: number;
  }
}