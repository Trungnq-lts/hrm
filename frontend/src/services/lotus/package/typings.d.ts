// @ts-ignore
/* eslint-disable */

declare namespace API {
  type PackageListItem = {
    id?: number;
    user?: {
      id?: string;
      username?: string;
      email?: string;
    };
    userId?: string;
    masterPlanId?: string;
    masterPlan?: MasterPlanListItem;
    productType?: string;
    startFee?: number;
    planPrice?: number;
    createAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
  };

  type PackageList = {
    data?: PackageListItem[];
    /** 列表的内容总数 */
    total?: number;
  };

  type PackageUpdateForm = {
    userId?: string;
    masterPlanId?: string;
  };

  type PackageCreateForm = {
    productType?: string;
    userId?: string;
    masterPlanId?: string;
    startFee?: number;
    planPrice?: number;
  };

  type PackageQueryParams = {
    user?: string;
    productType?: string;
    masterPlan?: number;
    current?: number;
    pageSize?: number;
  };
}
