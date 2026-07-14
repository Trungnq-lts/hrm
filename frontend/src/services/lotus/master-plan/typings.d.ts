// @ts-ignore
/* eslint-disable */

declare namespace API {
  type MasterPlanListItem = {
    id: number;
    name?: string;
    productType?: string;
    planType?: string;
    catId?: number;
    cat?:
      | string
      | {
          id?: number;
          name?: string;
          value?: number;
          label?: string;
        };
    goodsId?: number;
    createAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
  };

  type MasterPlanList = {
    data?: MasterPlanListItem[];
    total?: number;
  };

  type MasterPlanCreateForm = {
    name?: string;
    productType?: string;
    planType?: string;
    goodsId?: number;
    catId?: number;
    cat?:
      | string
      | {
          id?: number;
          name?: string;
          value?: number;
          label?: string;
        };
  };

  type MasterPlanQueryParams = {
    name?: string;
    productType?: string;
    planType?: string;
    current?: number;
    pageSize?: number;
    goodsId?: number;
    catName?: string;
  };
}
