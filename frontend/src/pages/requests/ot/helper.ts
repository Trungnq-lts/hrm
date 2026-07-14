import { requestType } from '@/consts/request';
import { ProjectRoles } from '@/consts/roles';
import moment from 'moment';
import { FormValueType } from './components/CreateUpdateRequest';

const getPM = (userProjects: any) => {
  let conformerId = '';
  for (const v of userProjects) {
    if (v.roleInProject == ProjectRoles.PM) {
      if (typeof v.userId === 'string') {
        conformerId = v?.userId;
        return conformerId;
      }
    }
  }
  return conformerId;
};

export const convertDataCreate = (value: FormValueType, id?: String): API.RequestCreateForm => {
  let reasonId = '',
    projectId = '',
    conformerId = '';

  if (typeof value.reasonId === 'string') {
    reasonId = value.reasonId;
  } else if (value.reasonId && value.reasonId.value) {
    reasonId = value.reasonId.value;
  }

  if (typeof value.projectId === 'string') {
    projectId = value.projectId;
  } else if (value.projectId && value.projectId.value) {
    projectId = value.projectId.value;
    for (const v of value.projectId.userProjects) {
      if (v.roleInProject == ProjectRoles.PM) {
        if (typeof v.userId === 'string') {
          conformerId = v?.userId;
        }
      }
    }
  }

  const re: API.RequestCreateForm = {
    userId: id,
    title: value.title ? value.title : value.code,
    content: value.content,
    type: requestType.OT,
    startAt: moment(value.dateRange[0]).format('yyyy-MM-DD HH:mm:ss'),
    endAt: moment(value.dateRange[1]).format('yyyy-MM-DD HH:mm:ss'),
    partialDay: value.partialDay,
    hours: value.hours,
  };

  if (projectId !== '') {
    re.projectId = projectId;
  }
  if (reasonId !== '') {
    re.reasonId = reasonId;
  }
  if (conformerId !== '') {
    re.conformerId = conformerId;
  }
  return re;
};

export const convertDataUpdate = (value: FormValueType): API.RequestUpdateForm => {
  let reasonId = '',
    projectId = '',
    conformerId= '';

  if (typeof value.reasonId === 'string') {
    reasonId = value.reasonId;
  } else if (value.reasonId && value.reasonId.value) {
    reasonId = value.reasonId.value;
  }

  if (typeof value.projectId === 'string') {
    projectId = value.projectId;
  } else if (value.projectId && value.projectId.value) {
    projectId = value.projectId.value;
    for (const v of value.projectId.userProjects) {
      if (v.roleInProject == ProjectRoles.PM) {
        if (typeof v.userId === 'string') {
          conformerId = v?.userId;
        }
      }
    }
  }

  const re: API.RequestUpdateForm = {
    title: value.title,
    content: value.content,
    // reasonId: value?.reasonId?.value,
    conformerId: value?.conformerId,
    // projectId: value?.projectId?.value,
    startAt: moment(value.dateRange[0]).format('yyyy-MM-DD HH:mm:ss'),
    endAt: moment(value.dateRange[1]).format('yyyy-MM-DD HH:mm:ss'),
    hours: value?.hours,
    partialDay: value?.partialDay,
  };

  if (projectId !== '') {
    re.projectId = projectId;
  }
  if (reasonId !== '') {
    re.reasonId = reasonId;
  }
  if (conformerId !== '') {
    re.conformerId = conformerId;
  }
  return re;
};

export const convertDataPmCreate = (value: FormValueType): API.RequestCreateForm => {
  let reasonId = '',
    projectId = '',
    conformerId = '';
  let listUserOT: API.UserID[] = [];

  if (typeof value.listUserOT !== 'string' && value.listUserOT) {
    for (const u of value.listUserOT) {
      const news: any = { userId: u.value };
      listUserOT.push(news);
    }
  }

  if (typeof value.reasonId === 'string') {
    reasonId = value.reasonId;
  } else if (value.reasonId && value.reasonId.value) {
    reasonId = value.reasonId.value;
  }

  if (typeof value.projectId === 'string') {
    projectId = value.projectId;
  } else if (value.projectId && value.projectId.value) {
    projectId = value.projectId.value;
    for (const v of value.projectId.userProjects) {
      if (v.roleInProject == ProjectRoles.PM) {
        if (typeof v.userId === 'string') {
          conformerId = v?.userId;
        }
      }
    }
  }

  const re: API.RequestCreateForm = {
    content: value.content,
    type: requestType.OT,
    startAt: moment(value.dateRange[0]).format('yyyy-MM-DD HH:mm:ss'),
    endAt: moment(value.dateRange[1]).format('yyyy-MM-DD HH:mm:ss'),
    hours: value?.hours,
    partialDay: value?.partialDay,
  };

  if (projectId !== '') {
    re.projectId = projectId;
  }
  if (reasonId !== '') {
    re.reasonId = reasonId;
  }
  if (conformerId !== '') {
    re.conformerId = conformerId;
  }
  if (listUserOT !== []) {
    re.listUserOT = listUserOT;
  }

  return re;
};
