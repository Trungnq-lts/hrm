import { request } from 'umi';
import { RequestQueryBuilder } from '@nestjsx/crud-request';

export async function masterPlans(p: API.MasterPlanQueryParams, options?: { [key: string]: any }) {
  const qb = RequestQueryBuilder.create();
  const data: any = {};
  if (p?.name) {
    data.name = { $cont: p.name };
  }
  if (p?.productType) {
    data.productType = p.productType;
  }
  if (p?.planType) {
    data.planType = p.planType;
  }
  if (p?.goodsId) {
    data.goodsId = p.goodsId;
  }
  if (p?.catName) {
    data['cat.name'] = {
      $cont: p.catName,
    };
  }
  if (Object.keys(data).length > 0) {
    qb.search(data);
  }
  qb.setPage(p.current || 1);
  return request<API.MasterPlanList>('/master-plan', {
    method: 'GET',
    params: qb.queryObject,
    ...(options || {}),
  });
}

export async function getMasterPlanCat(options?: { [key: string]: any }) {
  return request<API.MasterPlanListItem[]>('/master-plan/list/category', {
    method: 'GET',
    ...(options || {}),
  });
}

/** 新建规则 PUT /api/rule */
export async function updateMasterPlan(
  id: number | undefined,
  data: API.MasterPlanCreateForm,
  options?: { [key: string]: any },
) {
  return request<API.MasterPlanListItem>(`/master-plan/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

/** 新建规则 POST /api/rule */
export async function addMasterPlan(
  data: API.MasterPlanCreateForm,
  options?: { [key: string]: any },
) {
  return request<API.MasterPlanListItem>('/master-plan', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function addMasterPlanCat(
  data: {
    name: string;
  },
  options?: { [key: string]: any },
) {
  return request<API.MasterPlanListItem>('/master-plan/list/category', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

/** 删除规则 DELETE /api/rule */
export async function removeMasterPlan(id: number, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/master-plan/${id}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

export async function removeMasterPlans(ids: number[], options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/master-plan/delete/mutile`, {
    method: 'DELETE',
    data: {
      ids,
    },
    ...(options || {}),
  });
}

export async function selectBoxMasterPlan(
  s: {
    keyWords: string | undefined;
  },
  productType: string | undefined,
): Promise<{ value: number; label: string }[]> {
  const data: any = {};
  if (s.keyWords) {
    data.$or = [
      {
        name: { $cont: s.keyWords },
      },
    ];
  }

  if (!data.$or && productType && typeof productType === 'string') {
    data.productType = productType;
  }
  if (data.$or && productType && typeof productType === 'string') {
    data.$and = [
      {
        productType,
      },
    ];
  }
  const masterPlans = await request<API.MasterPlanList>('/master-plan', {
    method: 'GET',
    params: {
      s: data,
    },
  });
  if (!masterPlans) {
    return [];
  }

  return (
    masterPlans?.data?.map((m: API.MasterPlanListItem) => {
      return {
        value: m?.id || 0,
        label: m?.name || '',
      };
    }) || []
  );
}
