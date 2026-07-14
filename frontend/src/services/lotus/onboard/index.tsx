import { request } from "umi";

export async function listOnBoard(p: API.OnBoardQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p?.current,
    email: p?.email,
    phone: p?.phone,
    name: p?.name,
    code: p?.code,
    startAt:p?.startAt,
    endAt:p?.endAt,
    probationary:p?.probationary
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
  if(p?.probationary) {
    data.probationary = {$cont:p.probationary}
  }
  if(p?.endAt) {
    data.endAt = {$cont : p?.endAt}
  }
  if(p?.startAt) {
    data.startAt = { $cont : p?.startAt}
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }
  return await request<API.OnBoardList>('/onboards', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function listOnBoardCV(p?: API.OnBoardQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p?.current,
    email: p?.email,
    phone: p?.phone,
    name: p?.name,
    code: p?.code,
    startAt:p?.startAt,
    endAt:p?.endAt,
    probationary:p?.probationary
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


  return await request('/onboards/', {
    method: 'GET',
    params,
    ...(options || {}),
  })
}

export async function addOnBoard(data: API.OnBoardListItem) {
  return await request('/onboards', {
    method: 'POST',
    data
  })
}

export async function updateOnBoard(data: API.OnBoardListItem, id: string) {
  return await request(`/OnBoards/${id}`, {
    method: 'PATCH',
    data
  })
}

export async function getEvaluateById(id: string) {
  return await request(`/onboards/onboard-evaluate/${id}`, {
    method: "GET",
  })
}

export async function getOnBoardDetail(id: string) {
  return await request(`/onboards/onboard-detail/${id}`, {
    method: "GET",
  })
}