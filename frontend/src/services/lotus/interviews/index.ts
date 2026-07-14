import { request } from 'umi';
export async function interViews(data: API.InterviewListItem, id: string) {
  return await request<API.InterviewListItem>(`/all`, {
    method: 'GET',
    data,
  })
}

export async function addInterviews(data: API.InterviewListItem) {
  return await request<API.InterviewListItem>('/interviews/create', {
    method: 'POST',
    data,
  });
}

export async function fetchTotalEmployeeInProject() {
  return await request<API.InterviewListItem>(`/interviews/total-employee-in-project`, {
    method: 'GET',
  });
}
export async function updateJobRequest(data: API.InterviewListItem, id: string) {
  return await request<API.InterviewListItem>(`/interviews/${id}`, {
    method: 'PATCH',
    data,
  })
}


export async function getTitleById(data: API.InterviewListItem) {
  return await request<API.InterviewListItem>(`/job-requests`, {
    method: 'GET',
  })
}

export async function deleteInterviews(id: string) {
  return await request<API.InterviewList>(`/interviews/${id}`, {
    method: 'DELETE',
  })
}


export async function interviewsListParams(p: API.InterviewQueryParams, options?: { [key: string]: any } | undefined) {
  const params = {
    page: p.current
  };
  const data: any = {};
  if (p?.cvId) {
    data.cvId = { $cont: p?.cvId };
  }
  if (p?.jobRequest) {
    data.jobRequest = { $cont: p?.jobRequest }
  }
  if (p?.date) {
    data.date = { $cont: p?.date };
  }
  if (p?.type) {
    data.type = { $cont: p?.type };
  }
  if (p?.userId) {
    data.userId = { $cont: p?.userId }
  }
  if (p?.interviewers) {
    data.interviewer = { $cont: p?.interviewers }
  }
  if (p?.position) {
    data.position = { $cont: p?.position }
  }
  if (p?.address) {
    data.address = { $cont: p?.address }
  }
  if (p?.link) {
    data.link = { $cont: p?.link }
  }
  if (p?.jobRequest) {
    data.jobRequest = { $cont: p?.jobRequest }
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  const res = await request<API.InterviewList>('/interviews/all', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  return { data: res };
}

export async function listJobTable() {
  return await request<API.JobQueryParams>('/job-requests', {
    method: 'GET',
  });

}
export async function updateInterviews(data: API.InterviewUpdateListItem, id: string) {
  return await request(`/interviews/${id}`, {
    method: 'PATCH',
    data
  })
}