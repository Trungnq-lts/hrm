import { requestType } from '@/consts/request';
import { ProjectRoles } from '@/consts/roles';
import moment from 'moment';
import { FormValueType } from './components/CreateUpdateRequest';

export const convertDataCreate = (value: FormValueType, id?: string): API.RequestCreateForm => {
  let reasonId = '',
    projectId = '',
    conformerId =value?.conformerId ||'';

  if (typeof value?.reasonId === 'string') {
    reasonId = value?.reasonId;
  } else if (value?.reasonId && value?.reasonId?.value) {
    reasonId = value?.reasonId?.value;
  }

  if (typeof value?.projectId === 'string') {
    projectId = value?.projectId;
  } else if (value?.projectId && value?.projectId?.value) {
    projectId = value?.projectId?.value;
  }
  const re: API.RequestCreateForm = {
    userId: id,
    title: value?.title ? value.title : value?.code,
    content: value?.content,
    type: requestType.LEAVE,
    startAt: moment(value.dateRange[0]).format('yyyy-MM-DD'),
    endAt: moment(value.dateRange[1]).format('yyyy-MM-DD'),
    partialDay: value?.partialDay,
    files: value?.files,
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
    conformerId  =value?.conformerId ||'';;


  if (typeof value?.reasonId === 'string') {
    reasonId = value?.reasonId;
  } else if (value?.reasonId && value?.reasonId?.value) {
    reasonId = value?.reasonId?.value;
  }

  if (typeof value?.projectId === 'string') {
    projectId = value?.projectId;
  } else if (value?.projectId && value?.projectId?.value) {
    projectId = value?.projectId?.value;
  }

  const re: API.RequestUpdateForm = {
    title: value?.title,
    content: value?.content,
    conformerId: value?.conformerId,
    type: requestType.LEAVE,
    partialDay: value?.partialDay,
    startAt: moment(value.dateRange[0]).format('yyyy-MM-DD'),
    endAt: moment(value.dateRange[1]).format('yyyy-MM-DD'),
    files: value?.files,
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

export const convertDataUploadFiles = (value: FormValueType): API.RequestUpdateForm => {
  const re: API.RequestUpdateForm = {
    files: value?.files,
  };
  return re;
};
