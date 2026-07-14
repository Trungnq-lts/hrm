// @ts-ignore
/* eslint-disable */
import { request } from 'umi';

export async function searchUserById(userId?: string, options?: { [key: string]: any }) {
  return request<API.UserListItem>(`/users/id-and-name-pm/${userId}`, {
    method: 'GET',
    ...(options || {}),
  });
}

export async function searchUsers(
  s: string,
  roleId: number,
  userId: string | undefined,
  options?: { [key: string]: any },
) {
  const data: any = {
    $or: [
      {
        username: { $cont: s },
      },
      {
        email: { $cont: s },
      },
      {
        fullname: { $cont: s },
      },
    ],
  };
  data.$and = [{ roleId }];
  if (userId) {
    data.$and.push({ id: { $ne: userId } });
  }
  return request<API.UserList>('/users', {
    method: 'GET',
    params: {
      s: data,
    },
    ...(options || {}),
  });
}

export async function userIdAndName() {
  return request<API.UserIdAndName[]>('/users/id-and-name-user', { method: 'GET' });
}
export async function userManager() {
  return request<API.UserIdAndName[]>('/users/manager', { method: 'GET' });
}

/** 获取规则列表 GET /roles */
export async function users(p: API.UserQueryParams, options?: { [key: string]: any }) {
  const params = {
    // limit: p.pageSize,
    page: p.current,
  };
  const data: any = {};
  if (p?.username) {
    data.username = { $cont: p?.username };
  }
  if (p?.fullname) {
    data.fullname = { $cont: p?.fullname };
  }
  if (p?.email) {
    data.email = { $cont: p?.email };
  }
  if (p?.position) {
    data.position = { $cont: p?.position };
  }
  if (p?.departmentId) {
    data['department.code'] = { $cont: p?.departmentId };
  }
  if (p?.companyName) {
    data['department.companyId'] = { $cont: p?.companyName };
  }
  if (p?.isActive) {
    data.isActive = p?.isActive;
  }
  if (p?.startWorkDay && p?.startWorkDay != 'Invalid date') {
    data.startWorkDay = { $cont: p?.startWorkDay };
  }
  if (p?.role) {
    data['role.name'] = p?.role;
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }
  const value = await request<API.UserList>('/users', {
    method: 'GET',
    params,
    ...(options || {}),
  });
  const users = value?.data?.filter(v => !p?.birthday || (v?.birthday && new Date(v?.birthday).getMonth() === parseFloat(p.birthday) -1));

  return { 
    data: users,
    count : users?.length,
  }
}

/** 新建规则 PUT /api/rule */
export async function updateUser(
  id: string | undefined,
  data: API.UserUpdateForm,
  options?: { [key: string]: any },
) {
  return request<API.UserListItem>(`/users/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}
export async function usersContract(p: API.UserQueryParams, options?: { [key: string]: any }) {
  const params = {
    page: p.current,
    codeContract: p?.codeContract,
    endAtContract: p?.endAtContract && p?.endAtContract != 'Invalid date' ? p?.endAtContract : undefined,
    fullname: p?.fullname,
    nameContract: p?.nameContract,
  };
  const data: any = {};
  if (p?.fullname) {
    data.fullname = { $cont: p?.fullname };
  }
  if (p?.codeContract) {
    data.codeContract = { $cont: p?.codeContract };
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }
  return request<API.UserList>('/users/user-contract', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}


/** 新建规则 POST /api/rule */
export async function addUser(data: API.UserCreateForm, options?: { [key: string]: any }) {
  return request<API.UserListItem>('/users', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function userNotification(data?: API.CurrentUser, options?: { [key: string]: any }) {
  return request('/auth/pub-message', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function alertUserContract(options?: { [key: string]: any }) {
  return request('/users/alert', {
    method: 'GET',
    ...(options || {}),
  });
}

export async function addListUser(data: FormData, options?: { [key: string]: any }) {
  return request<API.UserListItem>('/users/import/excel', {
    method: 'POST',
    body: data,
    // requestType: 'form',
    // headers: {
    //   Accept: '*/*',
    //   'Content-Type': 'multipart/form-data',
    // },
  });
}

export async function addUserContract(data: FormData, options?: { [key: string]: any }) {
  return request<API.UserListItem>('/type-employees/import/excel', {
    method: 'POST',
    body: data,
  });
}

export async function addListUserCollaborators(data: FormData, options?: { [key: string]: any }) {
  return request<API.UserListItem>('/users/import/excel/collaborators', {
    method: 'POST',
    body: data,
  });
}

/** 删除规则 DELETE /api/rule */
export async function banUnBanUser(id: string, isActive: boolean, banAt: string, note: string, options?: { [key: string]: any }) {

  return request<Record<string, any>>(`/users/ban/${id}`, {
    method: 'PATCH',
    data: {
      isActive,
      banAt,
      note,
    },
    ...(options || {}),
  });
}

export async function firstLogin(options?: { [key: string]: any }) {
  return request<string>(`/me/first-login`, {
    method: 'PATCH',
    ...(options || {}),
  });
}

/** 获取当前的用户 GET /api/currentUser */
export async function currentUser(options?: { [key: string]: any }) {
  return request<API.CurrentUser>('/me', {
    method: 'GET',
    ...(options || {}),
  });
}

export async function queryPermission(options?: { [key: string]: any }) {

  return request<string[]>('/me/permissions', {
    method: 'GET',
    ...(options || {}),
  });
}

export async function updateMe(data: API.UserUpdateForm, options?: { [key: string]: any }) {
  return request<API.UserListItem>(`/me`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function updatePasswordMe(
  data: API.UserUpdatePasswordForm,
  options?: { [key: string]: any },
) {
  return request<API.ResSuccess>(`/me/password`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function updatePasswordBackupMe(
  data: API.UserUpdatePasswordForm,
  options?: { [key: string]: any },
) {
  return request<API.ResSuccess>(`/me/password-backup`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}

export async function queryCheckBackupPassword() {
  return request<{
    required: boolean;
  }>('/me/check-backup-password', {
    method: 'GET',
  });
}

export async function searchAgents(s: {
  keyWords: string | undefined;
}): Promise<{ value: string; label: string }[]> {
  const roles = await request<API.RoleListItem[]>('/roles', {
    method: 'GET',
    params: {
      s: {
        slug: {
          $in: ['agency', 'agency_2'],
        },
      },
    },
  });
  const roleIds: number[] | undefined = roles?.map((r: API.RoleListItem) => {
    return r.id;
  });
  const data: any = {};
  if (s.keyWords) {
    data.$or = [
      {
        username: { $cont: s.keyWords },
      },
      {
        email: { $cont: s.keyWords },
      },
      {
        fullname: { $cont: s.keyWords },
      },
    ];
  }

  data.$and = [
    {
      roleId: {
        $in: roleIds,
      },
    },
  ];
  const users = await request<API.UserList>('/users', {
    method: 'GET',
    params: {
      s: data,
    },
  });
  if (!users) {
    return [];
  }

  return (
    users?.data?.map((u: API.UserListItem) => {
      return {
        value: u?.id || '',
        label: `${u.username} (${u.email})`,
      };
    }) || []
  );
}

export async function getUserById(userId: string) {
  return await request(`/users/${userId}`, {
    method: 'GET',
  })
}

export async function getEnumPosition() {
  return await request('/users/positions', {
    method: 'GET',
  });
}

export async function getEnumStatus() {
  return await request('/users/status', {
    method: 'GET',
  });
}

export async function getEnumContract() {
  return await request('/users/contract', {
    method: 'GET',
  });
}
export async function resetPassword(id: string | undefined, options?: { [key: string]: any }) {
  return request<Record<string, any>>(`/users/reset/${id}`, {
    method: 'PATCH',
    ...(options || {}),
  });
}

export async function exportExcelContract() {
  return await request(`/type-employees/download/excel`, {
    responseType: 'blob',
  });
}

export async function exportHeadCount() {
  return await request(`/users/download/excel/headcount`, {
    responseType: 'blob',
  });
}

export async function exportOffDay() {
  return await request(`/users/download/excel/off-day`, {
    responseType: 'blob',
  });
}

export async function userOffTodays() {
  return await request('/users/off-today', {
    method: 'GET',
  });
}

export async function fetchLevels() {
  return await request('/users/levels', {
    method: 'GET',
  });
}

export async function fetchTeams() {
  return await request('/users/teams', {
    method: 'GET',
  });
}

export async function getBackupOffDay() {
  return await request('/users/backup-off-days', {
    method: 'GET',
  });
}
export async function getDays(id: string, date: string) {
  return await request(`/users/day-user/${id}`, { method: 'GET', params: { date } });
}

export async function getOffDays(id: string, date: string) {
  return await request(`/users/day-off-user/${id}`, { method: 'GET', params: { date } });
}

export async function resetOffDay(id: string) {
  return await request(`/users/reset-user-off-day/${id}`, { method: 'PATCH' });
}

export async function resetAllUserOffDay() {
  return await request('/users/reset-all-user-off-day', { method: 'POST' });
}

export async function reserveUserOffDay(data: API.ReserveOffDayParam) {
  return await request(`/users/reserve-user-off-day`, { method: 'POST', data });
}

export async function backupAllUserOffDay(data: API.BackupOffDayParam) {
  return await request(`/users/backup-all-user-off-day`, { method: 'POST', data });
}

export async function backupUserOffDay(id: string, data: API.BackupOffDayParam) {
  return await request(`/users/backup-user-off-day/${id}`, { method: 'POST', data });
}

export async function plusOffDayAllUser() {
  return await request('/users/plus-off-day-all-user', { method: 'POST' });
}

export async function getNotices() {
  return await request<API.NotificationItemList>('/notifications', { method: 'GET' });
}

export async function getTotalUnreadNotice() {
  const res = await request('/notifications/count/unread', { method: 'GET' });
  return {
    data: res.count,
  };
}

export async function readAllNotice() {
  return await request<API.NotificationItemList>('/notifications', { method: 'DELETE' });
}

export async function employeeReport(companyId: string, params: API.EmployeeReportParam) {
  return await request<API.EmployeeReportRes[]>(`/users/report/${companyId}`, { method: 'Get', params });
}

export async function userTurnOverReport() {
  return await request<API.UserTurnOverReport>(`/users/reports/user-turn-over`, { method: 'GET' });
}

export async function userInDepartmentReport() {
  return await request<API.UserInDepartmentReport[]>(`/users/reports/user-in-department`, { method: 'GET' });
}

export async function turnOverRateUserReport() {
  return await request<API.UserTurnOverRateReport>(`/users/reports/turn-over-rate-user`, { method: 'GET' });
}

export async function getWarningUserInfo() {
  return await request<API.WarningInfo[]>(`/users/warning-update-info`, { method: 'GET' })
}

export async function updateLeverUser(data: FormData, options?: { [key: string]: any }) {
  return request<API.UserListItem>('/users/import/excel/lever-user', {
    method: 'POST',
    body: data,
  });
}
