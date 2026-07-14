import { ProjectRoles } from '@/consts/roles';
import moment from 'moment';
import { FormValueType } from './components/CreateUpdateProject';

export const convertDataCreateUpdate = (v: FormValueType): API.ProjectUpdate => {
  let customerId: any = '';

  v.customerId?.key && typeof v?.customerId !== 'string' ? customerId = v?.customerId?.key : customerId = v?.customerId || '';

  let pmId: any = '';
  v?.pmId?.key && typeof v?.pmId !== 'string' ? pmId = v?.pmId?.key : pmId = v?.pmId;
  let departmentId: any = '';
  v?.departmentId?.key && typeof v?.departmentId !== 'string' ? departmentId = v?.departmentId?.key : departmentId = v?.departmentId;

  const pm = { userId: pmId, effort: 0 };

  const re: API.ProjectUpdate = {
    title: v?.title,
    description: v?.description,
    customerId,
    status: v?.status,
    code: v?.code,
    startAt: moment(v.dateRange[0]).format('YYYY-MM-DD'),
    endAt: moment(v.dateRange[1]).format('YYYY-MM-DD'),
    pm,
    departmentId,
    estimationEffort: v?.estimationEffort,
    billableEffort: v?.billableEffort,
    contract: v?.contract
  };
  return re;
};

export const convertDataUpdate = (v: FormValueType): API.ProjectUpdateForm => {
  const customerId = typeof v?.customerId === 'string' ? v?.customerId : v?.customerId?.value || '';
  const [startAt, endAt] = v?.dateRange;
  let usersProjects: API.UserProjectItem[] = [];

  v.userProjects?.map((item) => {
    let userItem = {
      roleInProject: '',
      userId: '',
      effort: 0,
    };
    if (typeof item?.userId === 'string') {
      userItem.userId = item?.userId;
    } else if (item?.userId && item?.userId?.value) {
      userItem.userId = item?.userId?.value;
    }

    if (typeof item?.roleInProject === 'string') {
      userItem.roleInProject = item?.roleInProject;
    }
    if (userItem?.roleInProject != ProjectRoles.PM) {
      usersProjects.push(userItem);
    }
  });
  const {title, description, code, status} = v
  const re: API.ProjectUpdateForm = {
    title, description, code, status, startAt, endAt,
    usersProjects: usersProjects?.map(({roleInProject, userId}) => ({roleInProject, userId})),
  };
  if (customerId !== '') {
    re.customerId = customerId;
  }

  return re;
};
export const convertDataAddMember = (v: FormValueType): API.AddMemberProject => {
  let listMember: any = [];
  listMember = v?.userProjects?.map((item) => {
    if (item?.userId?.key && typeof item?.userId !== 'string') {
      return { userId: item?.userId?.key };
    }
    return { userId: item?.userId };
  });
  const re: API.AddMemberProject = {
    usersProjects: listMember,
  };
  return re;
};

export const convertDataAllocate = (v: any): API.AllocationCreateForm => {
  const re: API.AllocationCreateForm = {
    projectId: v?.projectId,
    userId: v?.userId.value,
    effort: v?.effort,
    startAt: moment(v.dateRange[0]).format('yyyy-MM-DD'),
    endAt: moment(v.dateRange[1]).format('yyyy-MM-DD'),
  };

  return re;
};