// @ts-ignore
/* eslint-disable */
import moment from 'moment';
import { request } from 'umi';

export async function addRequest(data: API.RequestCreateForm, options?: { [key: string]: any }) {
  return request<API.RequestCreateForm>('/requests', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function uploadFiles(data: any, options?: { [key: string]: any }) {
  return request<any>('/requests/uploads', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function pmAddOTRequest(
  data: API.RequestCreateForm,
  options?: { [key: string]: any },
) {
  return request<API.RequestCreateForm>('/requests/pm-createOt', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}
export async function updateOTDay(id?:String | undefined,data?:API.RequestListItem){
  return request<API.RequestListItem>(`/requests/update-ot-day/${id}`,{
    method:'POST',
    data,
  })
}
export async function updateRequest(
  data: API.RequestUpdateForm,
  id?: String,
  options?: { [key: string]: any },
) {
  return request<API.RequestUpdateForm>(`/requests/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}


export async function approveRequest(
  id?: String,
  data?: API.RequestListItem,
  options?: { [key: string]: any },
) {
  return request<API.RequestListItem>(`/requests/approve/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}


export async function reviewRequest(
  data?: API.RequestReview,
  options?: { [key: string]: any },
) {
  return request<API.RequestReview>('/requests/review', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function approveMultipleRequest(
  data?:API.RequestReview,
  options?: { [key: string]: any },
) {
  return request<API.RequestReview>('/requests/approve-multiple', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}


export async function rejectRequest(
  id?: String,
  data?: API.RequestListItem,
  options?: { [key: string]: any },
) {
  return request<API.RequestListItem>(`/requests/reject/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function addListLeave(data: FormData) {
  return request<API.RequestList>('/me/leaves/import/excel', {
    method: 'POST',
    body: data,
  });
}

export async function addListOT(data: FormData) {
  return request<API.RequestList>('/me/ots/import/excel', {
    method: 'POST',
    body: data,
  });
}

export async function requests(p: API.RequestQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p.current,
  };

  const data: any = {};

  if (p?.user) {
    data['user.username'] = { $cont: p.user };
  }

  if (p?.conformer) {
    data['conformer.username'] = { $cont: p.conformer };
  }

  if (p?.project) {
    data['project.title'] = { $cont: p.project };
  }

  if (p?.status) {
    data.status = p.status;
  }

  if (p?.reasonId) {
    data.reasonId = p.reasonId;
  }

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  return request<API.RequestList>('/requests', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function meLeavesRequests(
  p: API.RequestQueryParams,
  options?: { [key: string]: any },
) {
  const params = {
    page: p.current,
    startAt: p.startAt,
  };

  const data: any = {};

  if (p?.user) {
    data['user.username'] = { $cont: p.user };
  }

  if (p?.conformer) {
    data['conformer.username'] = { $cont: p.conformer };
  }

  if (p?.project) {
    data['project.id'] = { $cont: p.project };
  }

  if (p?.status) {
    data.status = p.status;
  }

  if (p?.reasonId) {
    data.reasonId = p.reasonId;
  }

  if (p?.startAt && p?.startAt !== 'Invalid date') {
    data.startAt = { $cont: p?.startAt };
  }

  if (p?.department) {
    data['user.departmentId'] = { $cont: p?.department };
  }

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  const datas: any = await request<API.RequestList>('/me/leaves', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  return datas
}

export async function meOtsRequests(p: API.RequestQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p.current,
  };

  const data: any = {};

  if (p?.user) {
    data['user.username'] = { $cont: p.user };
  }

  if (p?.conformer) {
    data['conformer.username'] = { $cont: p.conformer };
  }

  if (p?.project) {
    data['project.id'] = { $cont: p.project };
  }

  if (p?.reasonId) {
    data.reasonId = p.reasonId;
  }

  if (p?.startAt) {
    data.startAt = { $cont: p?.startAt };
  }

  if (p?.status) {
    data.status = p.status;
  }

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  return request<API.RequestList>('/me/ots', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function deleteRequest(id?: string) {
  return request(`/requests/${id}`, {
    method: 'DELETE'
  });
}

export async function exportLEaveExcel(date: string) {
  const currentDate = new Date();
  if(date.length <= 0 ) date = moment(currentDate).format('YYYY-MM');
  return await request(`/requests/download/excel`, {
    responseType: 'blob',
    params: { date }
  });
}

export async function exportOTExcel(date: string) {
  return await request(`/requests/download/excel/ot`, {
    responseType: 'blob',
    params: { date }
  });
}

