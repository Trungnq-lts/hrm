import { request } from 'umi';

export async function getDays(date: string) {
  return await request(`/me/days`, { method: 'GET', params: { date } });
}

export async function getOffDays(date: string) {
  return await request(`/me/off-days`, { method: 'GET', params: { date } });
}

export async function getMyProjects() {
  const value = await request(`/me/projects`, { method: 'GET' });
  const data = value?.data?.map((v: { project: any }) => ({ ...v?.project }))
  return { data }
}
export async function getMyRequests() {
  return await request(`/me/requests`, { method: 'GET' });
}
export async function meMyRequests(
  p: API.RequestQueryParams,
  options?: { [key: string]: any },
) {
  const params = {
    page: p.current,
  };

  const data: any = {};

  if (p?.username) {
    data['user.username'] = { $cont: p.username };
  }

  if (p?.project) {
    data['project.title'] = { $cont: p.project };
  }

  if (p?.status) {
    data.status = p.status;
  }


  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  const datas: any = await request<API.RequestList>('/me/my-request', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  return datas
}

export async function meMyProjects(
  p: API.UserProjectQueryParam,
  options?: { [key: string]: any },
) {
  const params = {
    page: p.current,
  };

  const data: any = {};

  if (p?.status) {
    data['project.status'] = { $cont: p.status };
  }
  if (p?.title) {
    data['project.title'] = { $cont: p.title };
  }
  if (p?.code) {
    data['project.code'] = { $cont: p?.code };
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  const datas: any = await request<API.RequestList>('/me/my-project', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  return datas
}

export async function getMyTicket() {
  const value = await request(`/me/ticket`, { method: 'GET' });
  const data = value?.data?.map((v: { ticket: any }) => ({ ...v?.ticket }))
  return { data }
}