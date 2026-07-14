// @ts-ignore
/ eslint-disable /
import { format } from 'date-fns';
import { request } from 'umi';

export async function listErrorTimekeeping(p?: API.TimekeepingErrorQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p?.current,
  };
  
  const data: any = {
    $and: [
      { username: { $cont: p?.username } },
      { time: { $cont: p?.time }},
      { manager: { $cont: p?.manager }},
      { type: p?.type },
      { leaderConfirm: p?.leaderConfirm },
      { companyId  : {$cont:p?.companyId}},
      { department : {$cont:p?.department}}
    ]
  };
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  return request<API.TimeKeepingErrorList>('/timekeeping-errors', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function updateErrorTimekeepingInMonth(date: string) {
  return await request(`/timekeeping-errors/update-error-in-month`,{
    method:'POST',
    params: { date }
  })
}

export async function userNoteReasonTimekeepingError(
  id?: String,
  data?: API.TimeKeepingErrorListItem,
  options?: { [key: string]: any },
) {
  return request<API.TimeKeepingErrorListItem>(`/timekeeping-errors/update-reason/${id}`, {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function updateManagerTimekeepingError(
  id?: String,
  data?: API.TimeKeepingErrorListItem,
  options?: { [key: string]: any },
) {
  return request<API.TimeKeepingErrorListItem>(`/timekeeping-errors/update-manager/${id}`, {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function leaderConfirmMultiple(
  data?:API.MultipleTimekeepingError,
  options?: { [key: string]: any },
) {
  return request<API.MultipleTimekeepingError>('/timekeeping-errors/leader-confirm-multiple', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function leaderConfirm(
  id?: String,
) {
  return request<API.TimeKeepingErrorListItem>(`/timekeeping-errors/leader-confirm/${id}`, {
    method: 'POST',
  });
}

export async function leaderReject(
  id: String,
  data: API.TimeKeepingErrorListItem,
  options?: { [key: string]: any },
) {
  return request<API.TimeKeepingErrorListItem>(`/timekeeping-errors/leader-reject/${id}`, {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function adminConfirmMultiple(
  data?:API.MultipleTimekeepingError,
  options?: { [key: string]: any },
) {
  return request<API.MultipleTimekeepingError>('/timekeeping-errors/admin-confirm-multiple', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}


export async function adminConfirm(
  id?: String,
) {
  return request<API.TimeKeepingErrorListItem>(`/timekeeping-errors/admin-confirm/${id}`, {
    method: 'POST',
  });
}

export async function adminReject(
  id?: String,
  data?: API.TimeKeepingErrorListItem,
  options?: { [key: string]: any },
) {
  return request<API.TimeKeepingErrorListItem>(`/timekeeping-errors/admin-reject/${id}`, {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function exportExcelTimekeepingError(date: string) {
  return await request(`/timekeeping-errors/download/excel`, {
    responseType: 'blob',
    params: { date }
  });
}

export async function handleCreateRequests(
  id?: String,
  data?: API.TimeKeepingErrorListItem,
  options?: { [key: string]: any },
) {
  return request<API.TimeKeepingErrorCreateListItem>('/timekeeping-errors/requests', {
    method: 'POST',
    data,
    ...(options || {}),
  });
  }


export async function sendMailTimekeepingError(
  data?: API.TimekeepingErrorEmail,
  options?: { [key: string]: any },
) {
  return request<API.TimeKeepingErrorListItem>('/timekeeping-errors/send-mail', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function autoCreateRequest(
  date: string,
  options?: { [key: string]: any },
) {
  const data = {date}
  return request<API.TimeKeepingErrorListItem>('/timekeeping-errors/create-request', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function setDateCloseTimekeeping(
  param: API.TimeLimit,
  options?: { [key: string]: any },
) {
  const data = {
    dateCloseTimekeeping: format(new Date(param?.dateCloseTimekeeping || ''),'yyyy-MM-dd HH:mm:ss'),
    dateCloseUpdateReasonTimekeeping: format(new Date(param?.dateCloseUpdateReasonTimekeeping || ''),'yyyy-MM-dd HH:mm:ss'),
  }
  return request<API.TimeKeepingErrorListItem>('/timekeeping-errors/set-date-close-timekeeping', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function getDateCloseTimekeeping() {
  return request('/timekeeping-errors/get-date-close-timekeeping', {
    method: 'GET',
  });
}



export async function deleteTimekeepingError(id?: string) {
  return request(`/timekeeping-errors/delete/${id}`, {
    method: 'DELETE'
  });
}


export async function getListTimekeepingError(p?: API.TimekeepingErrorQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p?.current,
    username: p?.username,
    time: p?.time,
    type: p?.type,
    leaderConfirm: p?.leaderConfirm,
    manager: p?.manager,
    department: p?.department,
  };
  
  const data: any = {
    $and: [
      { username: { $cont: p?.username } },
      { time: { $cont: p?.time }},
      { manager: { $cont: p?.manager }},
      { type: p?.type },
      { leaderConfirm: p?.leaderConfirm },
    ]
  };
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  return request<API.TimeKeepingErrorList>('/timekeeping-errors/list', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}