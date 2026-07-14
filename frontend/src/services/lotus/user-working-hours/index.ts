// @ts-ignore
/* eslint-disable */
import { request } from 'umi';

export async function getUserWorkingHours(p: API.UserWorkingHourParam, options?: { [key: string]: any }) {
  const params = {
    userId: p?.userId
  };
  const data: any = {};
  if (p?.userId) {
    data.userId = p?.userId;
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }
  return await request<API.UserWorkingHourList>('/user-working-hours', {
    method: 'GET',
    params,
    ...(options || {}),
  });

}

export async function createUserWorkingHour(data: API.UserWorkingHourItem) {
  return request<API.UserWorkingHourItem>('/user-working-hours/create', {
    method: 'POST',
    data,
  });
}

export async function updateUserWorkingHour(id: string,data: API.UserWorkingHourItem) {
  return request<API.UserWorkingHourItem>(`/user-working-hours/update/${id}`, {
    method: 'POST',
    data,
  });
}

export async function deleteUserWorkingHour(id: string) {
  return request<API.UserWorkingHourItem>(`/user-working-hours/delete/${id}`, {
    method: 'DELETE',
  });
}