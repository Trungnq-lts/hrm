// @ts-ignore
/* eslint-disable */

declare namespace API {
  type RoleListItem = {
    id?: number;
    slug?: string;
    name?: string;
    roleId?: number;
    parent?: {
      id?: number;
      name?: string;
    };
    permissions?: string[];
    isCanEdit?: boolean;
    isActive?: boolean;
    createAt?: Date;
    updatedAt?: Date;
    deletedAt?: Date;
  };

  type RoleList = {
    data?: RoleListItem[];
    /** 列表的内容总数 */
    total?: number;
  };

  type RoleCreateForm = {
    slug?: string;
    name?: string;
    roleId?: number;
    permissions?: string[];
  };

  type RoleQueryParams = {
    name?: string;
    slug?: string;
    updatedAt?: string;
    current?: number;
    pageSize?: number;
  };
}
