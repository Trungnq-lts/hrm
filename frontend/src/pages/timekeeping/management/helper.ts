import { FormValueType } from './timekeeping-error/UpdateTimeKeepingError';
export const convertDataUpdate = (value: FormValueType): API.TimeKeepingErrorUpdateForm => {
  let manager = '';
  const { reason, type, time, username, content } = value;

  if (typeof value?.manager === 'string') {
    manager = value.manager;
  } else if (value?.manager && value?.manager?.value) {
    manager = value.manager.value;
  }
  const re: API.TimeKeepingErrorUpdateForm = { reason, type, time, username, content };
  if (manager !== '') {
    re.manager = manager;
  }
  if (type! == '') {
    re.type = type
  }
  return re;
};
export const convertDataCreate = (value: FormValueType): API.TimeKeepingErrorListItem => {
  let manager = '';
  const { reason, time, username, department } = value;

  if (typeof value?.manager === 'string') {
    manager = value.manager;
  } else if (value?.manager && value?.manager?.value) {
    manager = value.manager.value;
  }
  let type = ''
  if (typeof value?.type === 'string') {
    type = value.type
  } else if (value?.type && value?.type?.label) {
    type = value?.type.label
  }
  let companyId = '';
  if (typeof value?.companyId === 'string') {
    companyId = value.companyId
  } else if (value?.companyId && value?.companyId?.value) {
    companyId = value?.companyId.value
  }
  const re: API.TimeKeepingErrorListItem = { reason, time, username, department };
  if (manager !== '') {
    re.manager = manager;
  }
  if (type !== '') {
    re.type = type
  }
  if (companyId !== '') {
    re.companyId = companyId
  }
  return re
}
export const convertDataSendMail = (value: API.TimekeepingErrorEmail) => {
  let type = '';
  const { date, note } = value;

  if (typeof value?.type === 'string') {
    type = value.type;
  } else if (value?.type && value?.type?.value) {
    type = value.type.value;
  }
  const re: API.TimekeepingErrorEmail = { date, note };
  if (type !== '') {
    re.type = type;
  }
  return re;
};
