// @ts-ignore
/* eslint-disable */
import { request } from 'umi';

export async function listTickets(p: API.TicketQueryParam, options?: { [key: string]: any }) {
  const params = {
    ...p,
    page: p.current,
  };

  const data: any = {};

  if (p?.code) {
    data.code = { $cont: p.code };
  }
  if (p?.userId) {
    data.userId = { $cont: p.userId };
  }

  if (p?.username) {
    data.username = p.username;
  }

  if (p?.licensePlates) {
    data.license_plates = p.licensePlates;
  }

  if (p?.vehicle) {
    data.vehicle = p?.vehicle;
  }

  if (p?.model) {
    data.model = p?.model;
  }

  if (p?.color) {
    data.color = p?.color;
  }

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  return await request<API.TicketList>('/tickets/list', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function listTicket() {
  return await request('/tickets', {
    method: 'GET'
  });
}

export async function listTicketAvaiable() {
  return await request('/tickets/list-ticket-avaiable', {
    method: 'GET'
  });
}

export async function createTicket(data: API.TicketListItem[], options?: { [key: string]: any }) {
  return request<API.TicketListItem>('/tickets/create', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}


export async function updateTicket(
  data: API.TicketUpdate,
  id?: String,
  options?: { [key: string]: any },
) {
  return request<API.TicketListItem>(`/tickets/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function deleteTicket(id?: String, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/tickets/${id}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

export async function getMyTicket() {
  return await request('/tickets/my-ticket', {
    method: 'GET'
  });
}

export async function getTicketHistory(id: string) {
  return await request('/tickets/history', {
    method: 'GET',
    params: {
      id
    }
  });
}

export async function addListTicket(data: FormData) {
  return request<API.TicketList>(`/tickets/import`, {
    method: 'POST',
    body: data,
  });
}
