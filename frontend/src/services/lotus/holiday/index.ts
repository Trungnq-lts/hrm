// @ts-ignore
/* eslint-disable */
import { request } from 'umi';

export async function addHoliday(data: API.HolidayCreateForm, options?: { [key: string]: any }) {
  return request<API.HolidayCreateForm>('/holidays', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function updateHoliday(
  data: API.HolidayUpdateForm,
  id?: String,
  options?: { [key: string]: any },
) {
  return request<API.HolidayUpdateForm>(`/holidays/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function deleteHoliday(id?: String, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/holidays/${id}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

export async function listHoliday(p: API.HolidayQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p.current,
  };

  let data: any = {
    $and: [
      { type: { $cont: p?.type } },
      { $or: [{ startAt: { $cont: p?.startAt } }, { endAt: { $cont: p?.startAt } }] }
    ]
  };

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  return await request<API.HolidayList>('/holidays', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}
