import { request } from "umi";

export async function requestTicket(
  p: API.RequestTicketQueryParams,
  options?: { [key: string]: any },
) {
  const params = {
    page: p.current,
  };

  const data: any = {};

  if (p?.username) {
    data['username'] = { $cont: p.username };
  }
  if (p?.status) {
    data.status = p.status;
  }
  if (p?.type) {
    data.type = p.type;
  }
  if (p?.dueAt) {
    data.dueAt = p.dueAt;
  }
  if (p?.licensePlates) {
    data.licensePlates = p.licensePlates;
  }
  if (p?.vehicle) {
    data.vehicle = p.vehicle;
  }
  if (p?.model) {
    data.model = p.model;
  }
  if (p?.color) {
    data.color = p.color;
  }

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  const datas: any = await request<API.RequestTicketList>('/request-tickets', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  return datas
}

export async function findTicketByUserId(id: string) {
  return await request<API.RequestTicketListItem>('/request-tickets/finduser', {
    method: 'GET',
    params: {
      userId: id
    }
  });
}

export async function deleteRequestTicket(id?: string) {
  return request(`/request-ticket/${id}`, {
    method: 'DELETE'
  });
}

export async function addRequestTicket(data: API.RequestTicketCreateForm, options?: { [key: string]: any }) {
  return request<API.RequestTicketCreateForm>('/request-tickets/create', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function updateRequestTicket(
  data: API.RequestTicketUpdateForm,
  id?: String,
  options?: { [key: string]: any },
) {
  return request<API.RequestTicketUpdateForm>(`/request-tickets/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function approveRequestTicket(
  id?: String,
  data?: API.RequestTicketListItem,
  options?: { [key: string]: any },
) {
  return request<API.RequestTicketListItem>(`/request-tickets/approve/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function rejectRequestTicket(
  id?: String,
  data?: API.RequestTicketListItem,
  options?: { [key: string]: any },
) {
  return request<API.RequestTicketListItem>(`/request-tickets/reject/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function listReturnRequestTicket(
  p: API.RequestTicketQueryParams,
  options?: { [key: string]: any },
) {
  const params = {
    page: p.current,
    ...p
  };

  const data: any = {};

  if (p?.username) {
    data['username'] = { $cont: p.username };
  }
  if (p?.status) {
    data.status = p.status;
  }
  if (p?.type) {
    data.type = p.type;
  }
  if (p?.dueAt) {
    data.dueAt = p.dueAt;
  }
  if (p?.licensePlates) {
    data.licensePlates = p.licensePlates;
  }
  if (p?.vehicle) {
    data.vehicle = p.vehicle;
  }
  if (p?.model) {
    data.model = p.model;
  }
  if (p?.color) {
    data.color = p.color;
  }

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  const datas: any = await request<API.RequestTicketList>('/request-tickets/return', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  return datas
}

export async function listProvideRequestTicket(
  p: API.RequestTicketQueryParams,
  options?: { [key: string]: any },
) {
  const params = {
    page: p.current,
    ...p
  };

  const data: any = {};

  if (p?.username) {
    data['username'] = { $cont: p.username };
  }
  if (p?.status) {
    data.status = p.status;
  }
  if (p?.type) {
    data.type = p.type;
  }
  if (p?.dueAt) {
    data.dueAt = p.dueAt;
  }
  if (p?.licensePlates) {
    data.licensePlates = p.licensePlates;
  }
  if (p?.vehicle) {
    data.vehicle = p.vehicle;
  }
  if (p?.model) {
    data.model = p.model;
  }
  if (p?.color) {
    data.color = p.color;
  }

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  const datas: any = await request<API.RequestTicketList>('/request-tickets/provide', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  return datas
}

export async function recallRequestTicket(data: API.RequestTicketCreateForm, options?: { [key: string]: any }) {
  return request<API.RequestTicketCreateForm>('/request-tickets/recall', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}