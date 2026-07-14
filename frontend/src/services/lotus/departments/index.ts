import { request } from 'umi';

export async function listDepartment() {
	return await request('/departments', {
		method: 'GET'
	});
}

export async function listDepartmentTable(p: API.DepartmentQueryParams, options?: { [key: string]: any }) {
	const params:any = {
		limit: p.pageSize,
		page: p.current,
	};
	if (p?.code) {
		params.code =  p?.code ;
	}
	if (p?.name) {
		params.name =  p?.name ;
	}
	if (p?.company) {
		params.company = p?.company ;
	}
	
		
	return await request<API.DepartmentQueryParams>('/departments', {
		method: 'GET',
		params,
		...(options || {}),
	});
}

export async function addDepartment(data: API.Department) {
	return await request<API.Department>('/departments', {
		method: 'POST',
		data,
	})
}

export async function fetchTotalEmployeeInProject() {
	return await request<API.Department>(`/departments/total-employee-in-project`, {
		method: 'GET',
	});
}

export async function updateDepartment(data: API.Department, id: string) {
	return await request<API.Department>(`/departments/${id}`, {
		method: 'PATCH',
		data,
	})
}


export async function getOneDepartment(id: string) {
	return await request<API.Department>(`/departments/${id}`, {
		method: 'GET',
	})
}

export async function deleteDepartment(id: string) {
	return await request<API.Department>(`/departments/${id}`, {
		method: 'DELETE',
	})
}

export async function getListDepartment() {
	return await request(`/departments/list`, {
		method: 'GET',
	})
}