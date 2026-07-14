import { request } from 'umi';

export async function listRank() {
  return await request<API.RankList>('/rank/list', {
    method: 'GET',
  });
}

export async function createRank(data: API.RankCreate) {
  return await request<API.RankCreate>('/rank/create', {
    method: 'POST',
    data,
  });
}

export async function updateRank(id: string, data: API.RankUpdate) {
  return await request<API.RankUpdate>('/rank/update/' + id, {
    method: 'PATCH',
    data,
  });
}
export async function deleteRank(id: string) {
  return await request<Record<string, any>>('/rank/' + id, {
    method: 'DELETE',
  });
}
