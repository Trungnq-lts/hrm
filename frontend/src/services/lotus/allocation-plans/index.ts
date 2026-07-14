import { request } from 'umi';


export async function getVersions(projectId: string) {
  return await request<API.VersionItem[]>(`/allocation-plans/versions?projectId=${projectId}`, {})
}

export async function createVersions(projectId: string, startDate: string) {
  return await request<API.VersionItem[]>(`/allocation-plans/versions?projectId=${projectId}&startDate=${startDate}`, { method: "POST" })
}

export async function getMemberAllocationPlans(projectId: string, versionId: string) {
  return await request<API.VersionItem>(`/allocation-plans?projectId=${projectId}&versionId=${versionId}`, {})
}

export async function deleteVersion(id: string) {
  return await request<API.VersionItem[]>(`/allocation-plans/versions?versionId=${id}`, { method: "DELETE" })
}

export async function deleteAllocationPlan(id: string) {
  return await request<API.VersionItem[]>(`/allocation-plans?id=${id}`, { method: "DELETE" })
}

export async function createAllocationPlan(data: API.AllocationCreateForm, options?: { [key: string]: any }) {
  return request<API.AllocationCreateForm>('/allocation-plans', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function updateAllocationPlan(id: string, data: API.AllocationCreateForm, options?: { [key: string]: any }) {
  return request<API.AllocationCreateForm>(`/allocation-plans?id=${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function updateVersionStatus(id: string, status: string, reason?: string, options?: { [key: string]: any }) {
  let data: any = {}
  if (reason) { data.reason = reason }
  return request<API.AllocationCreateForm>(`/allocation-plans/versions/${id}/update-status?status=${status}`, {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function checkPlan(projectId: string) {
  return request<any>(`/allocation-plans/check-plan?projectId=${projectId}`, {})
}

export async function getPlanHistory(projectId: string) {
  return request<any>(`/allocation-plans/history?projectId=${projectId}`, {})
}

export async function reportPlan(projectId: string) {
  return request<any>(`/allocation-plans/report?projectId=${projectId}`, {})
}
