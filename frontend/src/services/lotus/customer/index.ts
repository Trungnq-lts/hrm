import { company } from './../../../../../backend/src/companies/data/companys';
// @ts-ignore
/* eslint-disable */
import {method} from 'lodash';
import {request} from 'umi';

export async function addCustomer(data: API.CustomerCreateForm, options?: {[key: string]: any}) {
  return request<API.CustomerCreateForm>('/customers', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function updateCustomer(
  data: API.CustomerUpdateForm,
  id?: String,
  options?: {[key: string]: any},
) {
  return request<API.CustomerUpdateForm>(`/customers/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function deleteCustomer(id?: String, options?: {[key: string]: any}) {
  return request<Record<string, any>>(`/customers/${id}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

export async function listCustomerIdAndName() {
  return request<API.CustomerIdAndName>(`/customers/id-and-name-customer`, {method: 'GET'});
}

export async function listCustomer(p?: API.CustomerQueryParams, options?: {[key: string]: any}) {
  const params = {
    page: p?.current,
    marketId: p?.marketId,
    company: p?.company,
    code: p?.code,
    name: p?.name,
  };

  return await request<API.CustomerList>('/customers/list', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function getCustomersInTimeRange(time: string) {
  const params = {
    time: time,
  }
  return await request<API.CustomerList>(`/customers/list-in-timeRange`, {
    method: 'GET',
    params,
  });
}

export async function getCustomersById(id: string) {
  return await request<API.CustomerListItem>(`/customers/${id}`, {
    method: 'GET',
  });
}
