import { request } from 'umi';
export async function jobRequest(data: API.JobListItem, id: number) {
  return await request<API.JobListItem>(`/job-requests/`, {
    method: 'GET',
    data,
  })
}
export async function listJobTableNew(p?: API.JobQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p?.current,
  };
  if (p?.departmentId) {
    params["departmentId"] = p?.departmentId;
  }
  if (p?.projectId) {
    params['projectId'] = p?.projectId
  }
  if (p?.code) {
    params['code'] = p?.code
  }
  if (p?.skillId) {
    params['skillId'] = p?.skillId
  }
  if (p?.status) {
    params['status'] = p?.status
  }
  const rs = await request<API.JobQueryParams>('/job-requests/news', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  return { data: rs, success: true };
}
export async function listJobTableAccepted(p?: API.JobQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p?.current,
  };
  if (p?.departmentId) {
    params["departmentId"] = p?.departmentId;
  }
  if (p?.projectId) {
    params['projectId'] = p?.projectId
  }
  if (p?.code) {
    params['code'] = p?.code
  }
  if (p?.skillId) {
    params['skillId'] = p?.skillId
  }
  if (p?.title) {
    params['title'] = p?.title
  }
  const rs = await request<API.JobQueryParams>('/job-requests/accepted', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  return { data: rs };
}
export async function addJobs(data: API.JobListItem) {
  return await request<API.JobListItem>('/job-requests', {
    method: 'POST',
    data,
  });
}

export async function addJobRequest(data: API.JobListItem) {
  return await request<API.JobListItem>('/job-requests', {
    method: 'POST',
    data,
  })
}

export async function acceptJobRequest(id: string) {
  return await request<API.JobListItem>(`/job-requests/accept/${id}`, {
    method: 'POST',
  })
}

export async function rejectJobRequest(id: string) {
  return await request<API.JobListItem>(`/job-requests/reject/${id}`, {
    method: 'POST',
  })
}

export async function listJobs() {
  return await request<API.JobListItem[]>('/job-requests', {
    method: 'GET',
  });
}


export async function fetchTotalEmployeeInProject() {
  return await request<API.JobListItem>(`/job-requests/total-employee-in-project`, {
    method: 'GET',
  });
}
export async function fetSkill() {
  return await request<API.JobListItem>(`/job-requests/`, {
    method: 'GET',
  });
}
export async function updateJobRequest(data: API.JobListItem, id: string) {
  return await request<API.JobListItem>(`/job-requests/${id}`, {
    method: 'PATCH',
    data,
  });
}
export async function getTitleById(id: string) {
  return await request(`/job-requests/${id}`, {
    method: 'GET',
  });
}

export async function deleteJobRequest(id: number) {
  return await request<API.JobList>(`/job-requests/${id}`, {
    method: 'DELETE',
  });
}
