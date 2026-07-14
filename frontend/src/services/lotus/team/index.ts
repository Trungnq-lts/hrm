
import { request } from "umi";

export async function getTeams() {
  return await request('/teams', {
    method: 'GET',
  });
}

export async function createTeam(data: API.FormCreateTeam, options?: {[key: string]: any}): Promise<API.FormCreateTeam> {
  
  return await request('/teams', {
    method: 'POST',
    data,
    ...(options || {})
  });
}

export async function listTeamTable(p: API.TeamQueryParams, options?: { [key: string]: any }) {
	const params:any = {
		limit: p?.pageSize,
		page: p?.current,
    name: p?.name,
    title: p?.title,
    departmentId: p?.departmentId,
    companyId: p?.companyId
	};

  if (p?.departmentId) {
		params.departmentId = p?.departmentId ;
	}
	
	return await request<API.TeamAPI>('/teams', {
		method: 'GET',
		params,
		...(options || {}),
	});
}

export async function updateTeam(data: API.TeamItem, id: string) {
	return await request<API.TeamItem>(`/teams/${id}`, {
		method: 'PATCH',
		data,
	})
}

export async function deleteTeam(id: string) {
	return await request<API.TeamItem>(`/teams/${id}`, {
		method: 'DELETE',
	})
}