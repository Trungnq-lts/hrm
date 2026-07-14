// @ts-ignore
/* eslint-disable */
import {request} from 'umi';

export async function createMarket(data: API.MarketCreateForm, options?: {[key: string]: any}) {
  return request<API.MarketCreateForm>('/markets', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function listMarket() {
  return await request<API.MarketList>('/markets', {
    method: 'GET',
  });
}

export async function updateMarket(
  data: API.MarketUpdateForm,
  id?: String,
  options?: {[key: string]: any},
) {
  return request<API.MarketUpdateForm>(`/markets/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function deleteMarket(id?: String, options?: {[key: string]: any}) {
  return request<Record<string, any>>(`/markets/${id}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

export async function getMarketsInTimeRange(time: string) {
  const params = {
    time: time,
  }
  return await request<API.MarketList>(`/customers/markets-in-timeRange`, {
    method: 'GET',
    params,
  });
}