declare namespace API {
  type Company = {
    id?: string;
    name?: string;
    code?: string;
  };


  type CompanyParams = {
    id?: string;
    name?: string;
    code?: string;
    createdAt?: string;
    updatedAt?: string;
  };

  type CompanyList = {
    data?: Company[];
    total?: number;
  };

}