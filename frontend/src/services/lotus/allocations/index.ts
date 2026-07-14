// @ts-ignore
/* eslint-disable */
import { AllocationStatus } from '@/consts/allocation';
import { RequestPartialTypes, requestType } from '@/consts/request';
import moment from 'moment';
import { request } from 'umi';
import { addDays, startOfDay, startOfMonth } from 'date-fns';

// Get user by username in allocation current
export async function getUserByUserName(data: API.User) { }

export async function addAllocation(
  data: API.AllocationCreateForm,
  options?: { [key: string]: any },
) {
  return request<API.AllocationCreateForm>('/allocations', {
    method: 'POST',
    data,
    ...(options || {}),
  });
}

export async function updateAllocation(
  data: API.AllocationUpdateForm,
  id?: String,
  options?: { [key: string]: any },
) {
  return request<API.AllocationUpdateForm>(`/allocations/${id}`, {
    method: 'PATCH',
    data,
    ...(options || {}),
  });
}
export async function deleteAllocation(id: string) {
  return request<API.AllocationListItem>(`/allocations/${id}`, {
    method: 'DELETE',
  });
}

export async function listAllocation(
  p?: API.AllocationQueryParams,
  options?: { [key: string]: any },
) {
  const params = {
    page: p?.current,
    take: p?.pageSize,
    projectName: p?.project?.title,
    userName: p?.user?.username,
    department: p?.department?.name,
  };

  const data: any = {};

  if (p?.projectId) {
    data['project.title'] = { $const: p?.projectId };
  }

  if (p?.userId) {
    data['user.username'] = { $const: p?.userId };
  }

  if (p?.otDays) {
    data.otDays = { $cont: p?.otDays };
  }

  if (p?.actualDays) {
    data.actualDays = { $cont: p?.actualDays };
  }

  if (p?.workDays) {
    data.workDays = { $cont: p?.workDays };
  }

  if (p?.effort) {
    data.effort = { $cont: p?.effort };
  }

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  return await request<API.AllocationList>('/allocations', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function allocateBill(data: any, options?: { [key: string]: any }) {
  const params = {
    monthYear: data?.monthYear,
    departmentId: data?.departmentId,
  };
  return await request<any>('/allocations/allocation-resource-dashboard', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function resourceAllocate(data: any, options?: { [key: string]: any }) {
  const { typeTable, typeDate, date, company, department, project, viewDetail } = data;
  return await request<any>('/allocations/allocation-resource', {
    method: 'GET',
    params: { typeDate, typeTable, date, company, department, project, viewDetail },
    ...(options || {}),
  });
}

export async function handleGetAllocation(
  url: string,
  p?: API.UserAllocationParam,
  options?: { [key: string]: any },
) {
  const params = {
    currentPage: p?.current,
    pageSize: p?.pageSize,
    project: p?.project,
    username: p?.username,
    month: p?.month,
    status: p?.status,
    department: p?.department,
    company: p?.company,
    contractType: p?.contractType,
  };
  const data: any = {};

  if (p?.project) {
    data['project'] = { $cont: p?.project };
  }

  if (p?.username) {
    data['username'] = { $cont: p?.username };
  }
  if (p?.month) {
    data['month'] = { $cont: p?.month };
  }
  if (p?.status) {
    data['status'] = { $cont: p?.status };
  }
  if (p?.username) {
    data['department'] = { $cont: p?.department };
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  const value = await request<any>(url, {
    method: 'GET',
    params,
    ...(options || {}),
  });


  let currentDate = new Date(p?.month || '');
  const days = moment(currentDate).daysInMonth();
  const holidays: API.HolidayListItem[] = value.holidays;
  const startDate = startOfMonth(new Date(p?.month || ''))
  const list = value?.data;

  const isBetween = (startAt: string, endAt: string, day: Date) => {
    return day.getTime() >= new Date(startAt).getTime() && day.getTime() <= new Date(endAt).getTime();
  };

  const getOTInDay = (ots: API.RequestListItem[], day: Date, projectId: string) => {
    return ots.reduce((total, ot) => {
      if (day.getDate() >= new Date(ot.startAt || '').getDate() &&
        day.getDate() <= new Date(ot.endAt || '').getDate() &&
        ot.projectId === projectId
      ) return ot.days ? total + ot.days : total
      return total;
    }, 0)
  }

  const getLeaveInDay = (leaves: API.RequestListItem[], day: Date, projectId: string) => {
    return leaves.reduce((total, leave) => {
      if (day.getDate() >= new Date(leave.startAt || '').getDate() &&
        day.getDate() <= new Date(leave.endAt || '').getDate() &&
        leave.projectId === projectId
      ) {
        const leaveDay = leave.partialDay === RequestPartialTypes.FULL_DAY ? 1 : 0.5
        return leave.days ? total + leaveDay : total
      }
      return total;
    }, 0)
  }

  const getLeaveNotAllocateInDay = (leaves: API.RequestListItem[], day: Date) => {
    return leaves.reduce((total, leave) => {
      if (day.getDate() >= new Date(leave.startAt || '').getDate() &&
        day.getDate() <= new Date(leave.endAt || '').getDate()
      ) {
        const leaveDay = leave.partialDay === RequestPartialTypes.FULL_DAY ? 1 : 0.5
        return leave.days ? total + leaveDay : total
      }
      return total;
    }, 0)
  }

  const checkISHoliday = (day: Date) => {
    return holidays?.some(holiday => new Date(`${holiday.startAt}`).getTime() <= day.getTime() && new Date(`${holiday.endAt}`).getTime() >= day.getTime())
  }

  const userAllocation: API.UserAllocation[] = list.map((item: any) => {
    if (item?.data && item?.data?.length > 0) {
      const projectAllocation: any[] = []
      const listLeaveNotAllocate = item?.leaveRequests?.filter((leave:any) => {
        const isInAllocate = item?.data?.find((v:any) => v?.projectId === leave?.projectId);
        return !isInAllocate;
      } )
      item.data.forEach((project: any) => {
        const dayInMonth = Array.from(Array(days), (x, index) => {
          return { day: index + 1, effort: 0 };
        });
        const leaveRequests = item.leaveRequests?.filter((item:any) =>  item?.projectId === project?.projectId);
        const otRequests = item.otRequests?.filter((item:any) =>  item?.projectId === project?.projectId);
        const dayAllocation = dayInMonth.map((value) => {
          let effort = 0;
          const dayOfMonth = addDays(startDate, value.day - 1)
          const isBanAt = item.banAt && new Date(item.banAt).getTime() < dayOfMonth.getTime();
          if (checkISHoliday(dayOfMonth) || isBanAt) {
            effort = -1;
          }
          else {
            for (const allocation of project?.allocate) {
              const checkEffort = isBetween(allocation?.startAt, allocation?.endAt, dayOfMonth);
              effort = checkEffort ? effort + allocation?.effort : effort;
            }
          }

          return { day: value?.day, effort: Number(effort.toFixed(1)) };
        });

        // get Leaves
        const leaves = []
        if (leaveRequests?.length) {
          const leaveInMonths = Array.from(Array(days), (x, index) => { return { day: index + 1, effort: 0 } });

          const leaveList = leaveInMonths?.map(leaveInMonth => {
            const dayOfMonth = addDays(startDate, leaveInMonth.day - 1);
            return {
              day: leaveInMonth?.day,
              effort: Number(getLeaveInDay(item.leaveRequests, dayOfMonth, project?.projectId).toFixed(1)) }
          })
          leaves.push({ type: requestType.LEAVE, allocate: leaveList })
        }

        // get OTs
        const ots = []
        if (otRequests?.length) {
          const otInMonths = Array.from(Array(days), (x, index) => {
            return { day: index + 1, effort: 0 };
          });
          const otList = otInMonths?.map(otInMonth => {
            const dayOfMonth = addDays(startDate, otInMonth.day - 1);
            return {
              day: otInMonth?.day,
              effort: Number(getOTInDay(item.otRequests, dayOfMonth, project?.projectId).toFixed(1))
            }
          })
          ots.push({ type: requestType.OT, allocate: otList })
        }

        projectAllocation.push({
          projectId: project?.projectId,
          project: project?.project,
          allocate: dayAllocation,
          leaves: leaves,
          ots: ots,
          lever:project?.level,
          isDaily:project?.isDaily
        })
      });
      let leaveNotAllocate={};
      if(listLeaveNotAllocate && listLeaveNotAllocate.length > 0){
        const project = listLeaveNotAllocate[0]?.project;
        const name = `${project?.code} (LEAVE)`;
        const leaveInMonths = Array.from(Array(days), (x, index) => { return { day: index + 1, effort: 0 } });
        const leaveList = leaveInMonths?.map(leaveInMonth => {
          const dayOfMonth = addDays(startDate, leaveInMonth.day - 1);
          return {
            day: leaveInMonth?.day,
            effort: Number(getLeaveNotAllocateInDay(listLeaveNotAllocate, dayOfMonth).toFixed(1)) }
        })
        leaveNotAllocate = {
          name,
          projectId:project?.id,
          allocate: leaveList
        }
      }

      return {
        unbill: p?.status === AllocationStatus.UNBILL,
        userId: item.userId,
        username: item?.username,
        projectAllocation: projectAllocation,
        leaveNotAllocate,
        month: value?.month,
        year: value?.year,
        days: days,
        lever : item?.lever,
        rate: item?.rate

      };
    } else {
      const dayUnAllocationInMonth: API.DayAllocation[] = Array.from(Array(days), (_, index) => {
        const dayOfMonth = addDays(startDate, index)
        const isBanAt = item.banAt && startOfDay(new Date(item.banAt)).getTime() < dayOfMonth.getTime();
        const effort = checkISHoliday(dayOfMonth) || isBanAt ? -1 : 0;
        return { day: index + 1, effort };
      });
      const projectUnAllocation: API.ProjectAllocations[] = [
        { project: 'Daily', allocate: dayUnAllocationInMonth,isDaily:true },
      ];
      return {
        unbill: p?.status === AllocationStatus.UNBILL,
        userId: item.userId,
        username: item?.username,
        projectAllocation: projectUnAllocation,
        month: value?.month,
        year: value?.year,
        days: days,
        lever:item?.lever
      };
    }
  });

  return {
    data: userAllocation,
    count: value?.count,
    page: value?.page,
    pageCount: value?.pageCount,
    total: value?.total,
    totalUnAllocate: value?.totalUnAllocate,
    totalUnBill: value?.totalUnBill,
  };
}

export async function listUserCurrentAllocation(
  p?: API.UserAllocationParam,
  options?: { [key: string]: any },
) {
  return await handleGetAllocation('/allocations/user-allocation', p, options)
}

export async function listUserCurrentAllocationDashboard(
  p?: API.UserAllocationParam,
  options?: { [key: string]: any },
) {
  return await handleGetAllocation('/allocations/user-current-allocation', p, options)
}

export async function listUserAllocation(
  p?: API.UserAllocationParam,
  options?: { [key: string]: any },
  userId?: string,
) {
  const params = {
    page: p?.current,
    take: p?.pageSize,
    month: p?.month,
    userId: userId,
  };
  const data: any = {};

  if (p?.month) {
    data['month'] = { $cont: p?.month };
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  const value = await request<any>(`/allocations/user-current`, {
    method: 'GET',
    params,
    ...(options || {}),
  });

  const month = value?.month;
  const year = value?.year;
  let currentDate = new Date();
  currentDate.setMonth(month - 1);
  currentDate.setFullYear(year);
  const days = moment(currentDate).daysInMonth();

  const isBetween = (startAt: Date, endAt: Date, day: number, month: number, year: number) => {
    const start = new Date(startAt);
    const end = new Date(endAt);
    const isAfterStartAt =
      start.getFullYear() < year ||
      (start.getFullYear() === year && start.getMonth() + 1 < month) ||
      (start.getFullYear() === year && start.getMonth() + 1 === month && start.getDate() <= day);
    const isBeforeEndAt =
      end.getFullYear() > year ||
      (end.getFullYear() === year && end.getMonth() + 1 > month) ||
      (end.getFullYear() === year && end.getMonth() + 1 === month && end.getDate() >= day);
    return isAfterStartAt && isBeforeEndAt;
  };

  const list = value?.data;
  const userAllocation: API.UserAllocation[] = list.map((item: any) => {
    if (item?.data && item?.data?.length > 0) {
      const jsonConvert = JSON.parse(item?.data);
      const projectAllocation = jsonConvert.map((allocate: any) => {
        const dayInMonth = Array.from(Array(days), (x, index) => {
          return { day: index + 1, effort: 0 };
        });
        const dayAllocation = dayInMonth.map((value) => {
          let effort = 0;
          for (const alo of allocate?.allocate) {
            const checkEffort = isBetween(alo?.startAt, alo?.endAt, value?.day, month, year);
            effort = checkEffort ? effort + alo?.effort : effort;
          }
          return { day: value?.day, effort: Number(effort.toFixed(1)) };
        });

        return {
          project: allocate?.project,
          allocate: dayAllocation,
        };
      });
      return {
        username: item?.username,
        projectAllocation: projectAllocation,
        month: month,
        year: year,
        days: days,
      };
    } else {
      const dayUnAllocationInMonth: API.DayAllocation[] = Array.from(Array(days), (x, index) => {
        return { day: index + 1, effort: 0 };
      });
      const projectUnAllocation: API.ProjectAllocations[] = [
        { project: '', allocate: dayUnAllocationInMonth },
      ];
      return {
        username: item?.username,
        projectAllocation: projectUnAllocation,
        month: month,
        year: year,
        days: days,
      };
    }
  });

  return {
    data: userAllocation,
    count: value?.count,
    page: value?.page,
    pageCount: value?.pageCount,
    total: value?.total,
  };
}

export async function listAllocationInMonth() {
  return await request<API.AllocationList>('/allocations/month', {
    method: 'GET',
  });
}

export async function exportExcel(date: string, contractType: string) {
  return await request(`/allocations/download/excel`, {
    responseType: 'blob',
    params: { date, contractType },
  });
}

export async function listMeAllocation(
  p: API.AllocationQueryParams,
  options?: { [key: string]: any },
) {
  const params = {
    page: p.current,
  };

  const data: any = {};

  if (p.projectId) {
    data['project.title'] = { $const: p.projectId };
  }

  if (p.userId) {
    data['user.username'] = { $const: p.userId };
  }

  if (p.otDays) {
    data.otDays = { $cont: p.otDays };
  }

  if (p.actualDays) {
    data.actualDays = { $cont: p.actualDays };
  }

  if (p.workDays) {
    data.workDays = { $cont: p.workDays };
  }

  if (p.effort) {
    data.effort = { $cont: p.effort };
  }

  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  return await request<API.AllocationList>('/me-allocations', {
    method: 'GET',
    params,
    ...(options || {}),
  });
}

export async function listAllocationByUser(
  p?: API.UserAllocationParam,
  options?: { [key: string]: any },
) {
  const params = {
    page: p?.current,
    take: p?.pageSize,
    username: p?.username,
    month: p?.month,
    department: p?.department,
    project: p?.project
  };
  const data: any = {};
  if (p?.username) {
    data['username'] = { $cont: p?.username };
  }
  if (p?.month) {
    data['month'] = { $cont: p?.month };
  }
  if (Object.keys(data).length > 0) {
    params['s'] = data;
  }

  const value = await request<any>(`/allocations/allocation-user`, {
    method: 'GET',
    params,
    ...(options || {}),
  });

  const month = value?.month;
  const year = value?.year;
  let currentDate = new Date();
  currentDate.setMonth(month - 1);
  currentDate.setFullYear(year);
  const days = moment(currentDate).daysInMonth();

  const isBetween = (startAt: Date, endAt: Date, day: number, month: number, year: number) => {
    const start = new Date(startAt);
    const end = new Date(endAt);
    const isAfterStartAt =
      start.getFullYear() < year ||
      (start.getFullYear() === year && start.getMonth() + 1 < month) ||
      (start.getFullYear() === year &&
        start.getMonth() + 1 === month &&
        (start.getDate() <= day || start.getDate() === day));
    const isBeforeEndAt =
      end.getFullYear() > year ||
      (end.getFullYear() === year && end.getMonth() + 1 > month) ||
      (end.getFullYear() === year &&
        end.getMonth() + 1 === month &&
        (end.getDate() >= day || end.getDate() === day));
    return isAfterStartAt && isBeforeEndAt;
  };

  const list = value?.data;
  const listOT = value?.otRequests;
  const listLeave = value?.leaveRequests;

  const userAllocation: API.UserAllocation[] = list.map((item: any) => {
    if (item?.data && item?.data?.length > 0) {
      let isHasOT = false;
      let isHasLeave = false;
      let isHasLeaveInAllocate = false;
      const listOTInMonth: any[] = [];
      const listLeaveInMonth: any[] = [];
      const jsonConvert = JSON.parse(item?.data);
      let projectAllocation: any[] = jsonConvert.map((projectAllocate: any) => {
        const dayInMonth = Array.from(Array(days), (x, index) => {
          return { day: index + 1, effort: 0 };
        });
        const dayAllocation = dayInMonth.map((value) => {
          let effort = 0;
          let effortLeaveCheck = 0;
          for (const alo of projectAllocate?.allocate) {
            const checkEffort = isBetween(alo?.startAt, alo?.endAt, value?.day, month, year);
            for (const leaveCheck of listLeave) {
              const checkEffortLeave = isBetween(
                leaveCheck?.startAt,
                leaveCheck?.endAt,
                value?.day,
                month,
                year,
              );
              if (
                checkEffortLeave &&
                projectAllocate?.projectId === leaveCheck?.projectId &&
                leaveCheck?.partialDay === RequestPartialTypes.FULL_DAY
              ) {
                effortLeaveCheck = 1;
              }
              if (
                checkEffortLeave &&
                projectAllocate?.projectId === leaveCheck?.projectId &&
                (leaveCheck?.partialDay === RequestPartialTypes.MORNING ||
                  leaveCheck?.partialDay === RequestPartialTypes.AFTERNOON)
              ) {
                effortLeaveCheck = 0.5;
              }
            }
            if (effortLeaveCheck === 0) {
              effort = checkEffort ? alo?.effort : effort;
            }
            if (effortLeaveCheck !== 0) {
              effort = (checkEffort ? alo?.effort : effort) - effortLeaveCheck;
            }
          }
          return { day: value?.day, effort: Number(effort.toFixed(1)) };
        });
        const dayOt = dayInMonth.map((value: any) => {
          let effortOt = 0;
          for (const ot of listOT) {
            const checkEffort = isBetween(ot?.startAt, ot?.endAt, value?.day, month, year);
            isHasOT = checkEffort && projectAllocate?.projectId === ot?.projectId ? true : isHasOT;
            effortOt =
              checkEffort && projectAllocate?.projectId === ot?.projectId ? ot?.days : effortOt;
          }
          return { day: value?.day, effort: Number(effortOt.toFixed(1)) };
        });
        const dayLeave = dayInMonth.map((value: any) => {
          let effortLeave = 0;
          for (const leave of listLeave) {
            const checkEffortLeave = isBetween(
              leave?.startAt,
              leave?.endAt,
              value?.day,
              month,
              year,
            );
            isHasLeave =
              checkEffortLeave && projectAllocate?.projectId === leave?.projectId
                ? true
                : isHasLeave;
            if (
              checkEffortLeave &&
              projectAllocate?.projectId === leave?.projectId &&
              leave?.partialDay === RequestPartialTypes.FULL_DAY
            ) {
              effortLeave = 1;
            }
            if (
              checkEffortLeave &&
              projectAllocate?.projectId === leave?.projectId &&
              (leave?.partialDay === RequestPartialTypes.MORNING ||
                leave?.partialDay === RequestPartialTypes.AFTERNOON)
            ) {
              effortLeave = 0.5;
            }
          }
          return { day: value?.day, effort: Number(effortLeave.toFixed(1)) };
        });
        if (isHasOT)
          listOTInMonth.push({
            project: `${projectAllocate?.project} (OT)`,
            allocate: dayOt,
            projectId: projectAllocate?.projectId,
          });
        if (isHasLeave)
          listLeaveInMonth.push({
            project: `${projectAllocate?.project} (LEAVE)`,
            allocate: dayLeave,
            projectId: projectAllocate?.projectId,
          });
        return {
          project: projectAllocate?.project,
          allocate: dayAllocation,
          projectId: projectAllocate?.projectId,
        };
      });
      if (listOTInMonth.length > 0 && projectAllocation.length > 0)
        projectAllocation = projectAllocation.concat(listOTInMonth);
      if (listLeaveInMonth.length > 0 && projectAllocation.length > 0)
        projectAllocation = projectAllocation.concat(listLeaveInMonth);
      return {
        username: item?.username,
        projectAllocation: projectAllocation,
        month: month,
        year: year,
        days: days,
      };
    } else {
      const dayUnAllocationInMonth: API.DayAllocation[] = Array.from(Array(days), (x, index) => {
        return { day: index + 1, effort: 0 };
      });
      const projectUnAllocation: API.ProjectAllocations[] = [
        { project: '', allocate: dayUnAllocationInMonth },
      ];
      return {
        username: item?.username,
        projectAllocation: projectUnAllocation,
        month: month,
        year: year,
        days: days,
      };
    }
  });

  return {
    data: userAllocation,
    count: value?.count,
    page: value?.page,
    pageCount: value?.pageCount,
    total: value?.total,
  };
}
