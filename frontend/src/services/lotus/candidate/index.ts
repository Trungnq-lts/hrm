import { request } from "umi";

export async function listCandidateRequest() {
  return await request('/candidate', {
    method: 'GET'
  });
}

export async function getCandidateById(candidateId: string) {
  return await request(`/candidate/${candidateId}`, {
    method: 'GET',
  })
}

export async function listCandidate(p: API.CandidateQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p.current,
  };
  const data: any = {
  };

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }
  return await request<API.CandidateList>('/candidate', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function getCandidatebyIdProject(id: string) {
  return await request(`/candidate/candidates/${id}`, {
    method: 'GET'
  });
}

export async function addCandidate(data: API.CandidateCreateForm, options?: { [key: string]: any }) {
  return request<API.CandidateCreateForm>('/candidate', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}
