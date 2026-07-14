import moment from 'moment';

export const convertDataCreate = (v: any): API.AllocationCreateForm => {
  const re: API.AllocationCreateForm = {
    projectId: v.projectId.value,
    userId: v.userId.value,
    workDays: v.workDays,
    actualDays: v.actualDays,
    otDays: v.otDays,
    effort: v.effort,
    startAt: moment(v.dateRange[0]).format('yyyy-MM-DD HH:mm:ss'),
    endAt: moment(v.dateRange[1]).format('yyyy-MM-DD HH:mm:ss'),
  };
  return re;
};

export const convertDataUpdate = (v: any): API.AllocationUpdateForm => {
  const re: API.AllocationUpdateForm = {
    projectId: v.projectId,
    userId: v.userId,
    workDays: v.workDays,
    actualDays: v.actualDays,
    otDays: v.otDays,
    effort: v.effort,
    startAt: moment(v.dateRange[0]).format('yyyy-MM-DD HH:mm:ss'),
    endAt: moment(v.dateRange[1]).format('yyyy-MM-DD HH:mm:ss'),
  };

  return re;
};
