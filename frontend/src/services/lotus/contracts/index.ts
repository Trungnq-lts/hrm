import { request } from 'umi';

export async function listContract(p: API.ContractQueryParams, options?: { [key: string]: any }) {

    const params = {
        page: p?.current,
    };

    const data: any = {};

    if (p?.name) {
        data.name = { $cont: p?.name };
    }

    if (p?.code) {
        data.code = { $cont: p?.code };
    }

    if (Object.keys(data).length > 0) {
        params['s'] = data;
    }


    return await request<API.ContractList>('/contracts', {
        method: 'GET',
        params,
    ...(options || {}),
    });
}

export async function listContractSelect() {
    return await request<API.ContractList>('/contracts', {
        method: 'GET',
      });    
}

export async function findContract(id?: string) {
    return await request<API.Contract>(`/contracts/${id}`, {
        method: 'GET',
      });    
}

export async function addContract(data: API.Contract) {
    return await request<API.Contract>('/contracts', {
        method: 'POST',
        data,
    })
}

export async function updateContract(data: API.Contract, id: string) {
    return await request<API.Contract>(`/contracts/${id}`, {
        method: 'PATCH',
        data,
    })
}

export async function deleteContract(id: string) {
    return await request<API.Contract>(`/contracts/${id}`, {
        method: 'DELETE',
    })
}

export async function changeContract(id?: string, type?: string) {
    return await request<API.Contract>(`/contracts/change-contract/${type}/${id}`, {
        method: 'POST',
    });
}

