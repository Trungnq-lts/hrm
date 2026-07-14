// @ts-ignore
/* eslint-disable */

declare namespace API {
  type MarketListItem = {
    id?: String;
    name?: String;
    code?: String;
    deletedAt?: String;
    updatedAt?: String;
    createdAt?: String;
    marketProjects?: Project[];
  };

  type MarketList = {
    data?: MarketListItem[];
    total?: number;
  };


  type MarketQueryParams = {
    id?: String;
    name?: String;
    code?: String;
    deletedAt?: String;
    updatedAt?: String;
    createdAt?: String;
    current?: number;
    pageSize?: number;
  };

  type MarketCreateForm = {
    name?: String;
    code?: String;
  };

  type MarketUpdateForm = {
    name?: String;
    code?: String;
  };

  type MaketItem = {
    id?: string;
    name?: string;
    code?: string;
  }
}
