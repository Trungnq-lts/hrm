import { request } from 'umi';

export async function getListNews(p?: any, options?: { [key: string]: any }) {
  const params: any = {}

  const { current, pageSize, period,title } = p;
  if (current) {
    params.page = current
  }

  if (pageSize) {
    params.limit = pageSize
  }

  if (period) {
    const [startDateTime, endDateTime] = period;
    params.startAt = startDateTime;
    params.endAt = endDateTime;
  }
  if(title){
    params.title = `${title}`.toLocaleLowerCase();
  }
  return await request(`/news/manager`, { method: 'GET', params: params });
}

export async function postNews(payload:API.PostNewsBody){
  return await request('/news',{method:'POST',data:payload})
}

export async function updateNews(id:string,payload:API.PostNewsBody){
  return await request(`/news/${id}`,{method:'PATCH',data:payload})
}

export async function deleteNews(id:string){
  return await request(`/news/${id}`,{method:'DELETE'})
}