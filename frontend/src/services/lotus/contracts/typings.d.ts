declare namespace API {
    type Contract = {
      id?: string;
      name?: string;
      code?: string;
      users?:User[];
      createdAt?: string;
      updatedAt?: string;
    };
  
    type ContractList = {
      data?: Contract[];
      total?: number;
    };
    type ContractQueryParams = {
      id?: string;
      users?: API.User[];
      name?: string;
      code?: string;
      createdAt?: string;
      updatedAt?: string;
      current?: number;
      pageSize?: number;
    };
  }
  