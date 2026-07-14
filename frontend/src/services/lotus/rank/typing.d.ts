// @ts-ignore
/* eslint-disable */

declare namespace API {
  type RankListItem = {
    id?: string;
    name?: string;
    code?: string;
    rate?: number;
  };

  type RankList = {
    data?: RankListItem[];
    total?: number;
  };

  type RankUpdate = {
    name?: string;
    rate?: number;
  };

  type RankCreate = {
    name?: string;
    code?: string;
    rate?: number;
  };
}
