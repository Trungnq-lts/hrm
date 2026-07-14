import { request } from 'umi'

// lưu mới lịch sử  loại hợp đồng cho nhân viên
export async function addChangeContract(data: API.ContractHistory) {
    return await request<API.ContractHistory>(`/type-employees`, {
        method: 'POST',
        data: data,
    })
}

//Sửa lịch sử  đã lưu.
export async function updateTypeEmployee(id: string, data: API.ContractHistory) {
    return await request<API.ContractHistory>(`/type-employees/${id}`, {
        method: 'PATCH',
        data: data,
    })
}

// lấy history follow user id
export async function getContractHistory(username: string){
    return await request<API.ContractHistory[]>(`/type-employees/${username}/history`, {
        method: 'GET',
    })
}

export async function deleteTypeEmployee(id: string){
    return request<Record<string, any>>(`/type-employees/${id}`, {
        method: 'DELETE',
    })
}

export async function activeUnActiveTypeEmployee(id: string, isActive: boolean, userId: string, options?: { [key: string]: any }) {
    return request<Record<string, any>>(`/type-employees/active-contract/${id}`, {
        method: 'PATCH',
        data: {
            isActive,
            userId
        },
        ...(options || {}),
    });
}