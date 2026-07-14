// @ts-ignore
/* eslint-disable */
import { request } from 'umi';

/** 获取规则列表 GET /roles */
export async function packages(p: API.PackageQueryParams, options?: { [key: string]: any }) {
  const params = {
    // limit: p.pageSize,
    page: p.current,
  };
  const data: any = {};
  if (p?.user) {
    data.userId = p.user;
  }
  if (p?.productType) {
    data.productType = p.productType;
  }
  if (p?.masterPlan) {
    data.masterPlanId = p.masterPlan;
  }

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }
  return request<API.PackageList>('/packages', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

/** 新建规则 PUT /api/rule */
export async function updatePackages(
  id: number | undefined,
  data: API.PackageUpdateForm,
  options?: { [key: string]: any },
) {
  return request<API.PackageListItem>(`/packages/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

/** 新建规则 POST /api/rule */
export async function addPackage(data: API.PackageCreateForm, options?: { [key: string]: any }) {
  return request<API.PackageListItem>('/packages', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function removePackages(ids: number[] | undefined, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/packages/delete/mutile`, {
    method: 'DELETE',
    data: {
      ids,
    },
    ...(options || {}),
  });
}
