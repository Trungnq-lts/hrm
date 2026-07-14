// @ts-ignore
/* eslint-disable */
import { request } from 'umi';

export async function getRoles(options?: { [key: string]: any }) {
  return request<API.RoleListItem[]>('/roles', {
    method: 'GET',
    ...(options || {}),
  });
}

/** 获取规则列表 GET /roles */
export async function role(params: API.RoleQueryParams, options?: { [key: string]: any }) {
  const data: any = {};
  if (params?.name) {
    data.name = { $cont: params.name };
  }
  if (params?.slug) {
    data.slug = { $cont: params.slug };
  }
  return request<API.RoleList>('/roles', {
    method: 'GET',
    params: {
      s: data,
      limit: params.pageSize,
      page: params.current,
    },
    ...(options || {}),
  });
}

/** 新建规则 PUT /api/rule */
export async function updateRole(
  id: number | undefined,
  data: API.RoleCreateForm,
  options?: { [key: string]: any },
) {
  return request<API.RoleListItem>(`/roles/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

/** 新建规则 POST /api/rule */
export async function addRole(data: API.RoleCreateForm, options?: { [key: string]: any }) {
  return request<API.RuleListItem>('/roles', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

/** 删除规则 DELETE /api/rule */
export async function removeRole(id: number, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/roles/${id}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

export async function removeRoles(ids: number[], options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/roles/`, {
    method: 'DELETE',
    data: {
      ids,
    },
    ...(options || {}),
  });
}

export async function permissions(options?: { [key: string]: any }) {
  return request('/roles/permissions', {
    method: 'GET',
    ...(options || {}),
  });
}
