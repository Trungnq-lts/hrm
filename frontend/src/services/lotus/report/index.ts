// @ts-ignore
/* eslint-disable */
import { request } from 'umi';

export async function exportExcel(date: string) {
  return await request(`/allocations/download/excel/resource-dashboard`, {
    responseType: 'blob',
    params: { date }
  });
}

export async function listProjectSelect() {
  return await request('/projects', {
    method: 'GET',
  });
}

export async function sumOTUser(  p?: API.ReportSumOTParams ) {
  const params = {
    page: p?.current,
    username: p?.username,
    department: p?.department,
    project: p?.project,
    startAt: p?.startAt,
  };
  return await request(`/requests/report/sum-ot`, {
    method: 'GET',
    params,
  });
}

export async function reportOffDayUsers(  p?: API.ReportOffDayParams ) {
  const params = {
    page: p?.current,
    username: p?.username,
    department: p?.department,
    project: p?.project,
    year: p?.year,
  };
  return await request(`/requests/report/off-day-user`, {
    method: 'GET',
    params,
  });
}