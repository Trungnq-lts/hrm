// @ts-ignore
/* eslint-disable */

declare namespace API {
  type CustomerListItem = {
    id?: String;
    name?: String;
    company?: String;
    code?: String;
    marketId?: String;
    market?: MaketItem;
    deletedAt?: String;
    updatedAt?: String;
    createdAt?: String;
    market?: MaketItem;
    customerPojects?: Project[];
    currentmarket?: MaketItem;
  };

  type CustomerList = {
    data?: CustomerListItem[];
    total?: number;
  };

  type CustomerIdAndName = {
    id?: String;
    name?: String;
  }

  type CustomerQueryParams = {
    id?: String;
    name?: String;
    company?: String;
    code?: String;
    marketId?: String;
    deletedAt?: String;
    updatedAt?: String;
    createdAt?: String;
    current?: number;
    pageSize?: number;
  };

  type CustomerCreateForm = {
    name?: String;
    company?: String;
    code?: String;
    marketId?: String;
  };

  type CustomerUpdateForm = {
    name?: String;
    company?: String;
    code?: String;
    marketId?: String;
  };
}
