// @ts-ignore
/* eslint-disable */
import { ProjectRoles } from '@/consts/roles';
import { format, startOfMonth } from 'date-fns';
import { request } from 'umi';

export async function listProject() {
    return await request<API.ProjectList>('/projects', {
    method: 'GET'
  });
}

export async function addProject(data: API.ProjectCreateForm, options?: { [key: string]: any }) {
  return request<API.ProjectCreateForm>('/projects', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function updateProject(
  data: API.ProjectUpdate,
  id?: String,
  options?: { [key: string]: any },
) {
  return request<API.ProjectListItem>(`/projects/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

// Api update member in projects
export async function addMemberProject(
  data: API.AddMemberProject,
  id?: string,
  options?: { [key: string]: any },
) {
  return request<API.AddMemberProject>(`/projects/${id}/add-member`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function listProjects(p: API.ProjectQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p.current,
  };

  const data: any = {};

  if (p?.title) {
    data.title = { $cont: p.title };
  }

  if (p?.code) {
    data.code = { $cont: p.code };
  }

  if (p?.sale) {
    data['sale.username'] = { $cont: p.sale };
  }

  if (p?.status) {
    data.status = p.status;
  }

  if (p?.contract) {
    data.contract = p.contract;
  }

  if (p?.billableEffort) {
    data.billableEffort = p?.billableEffort;
  }

  if (p?.estimationEffort) {
    data.estimationEffort = p?.estimationEffort;
  }

  if (p?.customer) {
    data['customer.name'] = { $cont: p.customer };
  }
  if (p?.departmentId) {
    data.departmentId = { $cont: p?.departmentId }
  }
  if (p?.timeFilter) {
    const time = format(startOfMonth(new Date(p.timeFilter)), 'yyyy-MM-dd')
    data.startAt = { $lte: time }
    data.endAt = { $gt: time }
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }
  const value = await request<API.ProjectList>('/projects', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  const responseData = value?.data?.reduce((list,project) => {
    const isHasPM = !p?.pmUsername || project?.userProjects?.find(v => v?.userId === p?.pmUsername && v?.roleInProject === ProjectRoles.PM);
    const isInProject = !p?.isMyProject || project?.userProjects?.find(v => v?.userId === p?.isMyProject);
    if(isHasPM && isInProject){
      return [...list,project];
    }
    return list;
  },[] as API.ProjectListItem[])
  return {
    data: responseData,
    total: responseData?.length
  }
}

export async function listProjectSelect() {
  return await request<API.ProjectList>('/projects', {
    method: 'GET',
  });
}

export async function listUser() {
  return await request<API.UserList>('/users', {
    method: 'GET',
  });
}

export async function customersSelect() {
  return await request<API.CustomerList>('/customers', {
    method: 'GET',
  });
}

export async function deleteProject(id?: String, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/projects/${id}`, {
    method: 'DELETE',
    ...(options || {}),
  });
}

export async function getProjectById(id: string) {
  return await request<API.ProjectListItem>(`/projects/${id}`);
}


// import project from excel
export async function addListProject(data: FormData) {
  return request<API.ProjectList>(`/projects/excel`, {
    method: 'POST',
    body: data,
  });
}

export async function getMemberInProject(id: string, date?: string) {
  const params = { date };
  return await request<API.UserProjectItem>(`/projects/${id}/list-member`, {
    method: 'GET',
    params
  });
}

export async function getDashboardProject(p: API.ProjectQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p.current,
    title: p?.title,
    code: p?.code,
    status: p?.status
  };

  return await request<API.ProjectList>('/me/dashboard-project', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function getMyProject(params?: { startAt: string, endAt?: string }) {
  return await request<API.ProjectList>(`/projects/my-projects`, {
    method: 'GET',
    params
  });
}

export async function getProjectInTimeRange(time: string) {
  const params = {
    time: time,
  }
  return await request<API.ProjectList>(`/projects/list-in-timeRange`, {
    method: 'GET',
    params,
  });
}

export async function changeUserProjectStatus(id: string, status: string) {
  return await request<API.UserProjectItem>(`/projects/user-project/${id}/change-status?status=${status}`, {
    method: 'Post',
  });
}
