import { request } from "umi";

export async function listOffer(p: API.OfferQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p.current,
  };
  const data: any = {
  };
  if (p?.username) {
    data.username = { $cont: p.username };
  }
  if (p?.name) {
    data.name = { $cont: p.name };
  }
  if (p?.code) {
    data.code = { $cont: p.code };
  }
  if (p?.email) {
    data.email = { $cont: p.email };
  }
  if (p?.phone) {
    data.phone = { $cont: p.phone };
  }

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }
  return await request<API.OfferList>('/offers', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function sendMailOffer(data: any) {
  return await request('/email/send-mail', {
    method: 'POST',
    data
  })
}

export async function addOffer(data: API.OfferListItem) {
  return await request('/offers', {
    method: 'POST',
    data
  })
}

export async function updateOffer(data: API.OfferListItem, id: string) {
  return await request(`/offers/${id}`, {
    method: 'PATCH',
    data
  })
}

export async function getEvaluateById(id: string) {
  return await request(`/offers/offer-evaluate/${id}`, {
    method: "GET",
  })
}

export async function getOfferDetail(id: string) {
  return await request(`/offers/offer-detail/${id}`, {
    method: "GET",
  })
}

export async function updateStatusOffer(id: string,data:API.OfferListItem) {
  return await request(`/offers/update-status/${id}`, {
    method: "POST",
    data
  })
}