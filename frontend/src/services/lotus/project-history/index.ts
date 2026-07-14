// @ts-ignore
/* eslint-disable */
import { request } from 'umi';
import { getUserById } from '../user';
import { getOneDepartment } from '../departments';
import { getCustomersById } from '../customer';

export async function getProjectHistory(projectId: string) {
  const res = await request<API.ProjectHistoryListItem[]>(`/projects-history/list-history`, {
    method: 'GET',
    params: {
      projectId
    }
  });
  for ( let item of res) {
    item.project = item?.data && JSON.parse(item?.data)
    item.user = item?.userId && await getUserById(item?.userId)
    item.project.pm = item?.project?.pmId && await getUserById(item?.project?.pmId)
    const customer = item?.project?.customerId && await getCustomersById(item?.project?.customerId)
    if(customer != "") {
      item.project.customer = customer
    }
    const department = item?.project?.departmentId && await getOneDepartment(item?.project?.departmentId)
    if(department){
      item.project.department =  department
    }
  }
  return res
}