import { request } from 'umi';

export async function addCompany(company: API.Company) {
  return await request<API.CompanyParams>('/company', {
    method: 'POST',
    data: company,
  });
}

export async function getCompany(p?: API.CompanyParams, options?: { [key: string]: any }) {
  const params = {
    // page: p.current,
  };
  const data: any = {};
  if (p?.code) {
    data.code = { $cont: p?.code };
  }
  if (p?.name) {
    data.name = { $cont: p?.name };
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }
  const dataS = await request<API.CompanyList>('/company', {
    method: 'GET',
    params,
    ...(options || {}),
  });

  return dataS;
}

export async function updateCompany(company: API.Company, id: string) {
  return await request<API.CompanyParams>(`/company/${id}`, {
    method: 'PATCH',
    data: company,
  });
}

export async function deleteCompany(id: string) {
  return await request<API.Department>(`/company/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchTotalUser() {
  const data = await request<API.Company>(`/company/users`, {
    method: 'GET',
  });

  return data;
}

export async function fetchTotalCompany() {
  const data = await request<API.CompanyList>('/company', { method: 'GET' });
  return data;
}
