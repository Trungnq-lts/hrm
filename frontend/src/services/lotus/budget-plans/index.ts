import { request } from "umi";


export async function getBudgetPlans(projectId: string, options?: { [key: string]: any },) {
  return request<any>(`/budget-plans?projectId=${projectId}`, {
    method: 'GET',
    ...(options || {}),
  });
}

export async function createNewVersion(projectId:string){
  return request<API.BudgetPlanItem[]>(`/budget-plans/version?projectId=${projectId}`,{method:"POST"})
}

export async function updateBudgetPlan(id:string,payload:API.BudgetPlanItem){
  return request<API.BudgetPlanItem[]>(`/budget-plans/?id=${id}`,{method:"PATCH",data:payload})
}
