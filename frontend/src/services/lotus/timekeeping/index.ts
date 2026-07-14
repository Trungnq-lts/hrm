// @ts-ignore
/* eslint-disable */
import { request } from 'umi';

export async function listTimekeeping(p?: API.TimekeepingQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p?.current,
  };

  const data: any = {
    $and: [
      { username: { $cont: p?.username } },
      { $or: [{ inAt: { $cont: p?.inAt } }, { outAt: { $cont: p?.inAt } }] },
      { company: {$cont: p?.company}},
      { department: {$cont: p?.department}}
    ]
  };

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  return request<API.TimeKeepingList>('/timekeepings/', {
    method: 'GET',
    params:p,
    ...(options || {}),
  });
}

export async function exportExcel(date: string) {
  return await request(`/timekeepings/download/excel`, {
    responseType: 'blob',
    params: { date }
  });
}
export async function getErrorInMonth(date:string) {
  return await request(`/allocations/error-in-month`,{
    method:'GET',
    params:{ date }
  })
}

export async function getOTTimekeeping(username:string,date:string) {

  const params = {
    username: username,
    date:date
  }
  return await request(`/timekeepings/ot/timekeeping`,{
    method:'GET',
    params
  })
}

export async function getListTimekeeping(p?: API.TimekeepingQueryParams, options?: { [key: string]: any }) {  
  return request<API.TimeKeepingList>('/timekeepings/list', {
    method: 'GET',
    params:p,
    ...(options || {}),
  });
}

export async function getCurrentTimekeeping() {  
  return request<API.TimeKeepingList>('/timekeepings/current-timekeeping', {
    method: 'GET',
  });
}