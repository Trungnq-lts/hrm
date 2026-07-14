export const requestType = {
  OT: 'OT',
  LEAVE: 'LEAVE',
};

export const  MultipleRequest  = 'MultipleRequest';

export const requestStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  REVIEWED: 'REVIEWED',
  REQUEST_OT:'REQUEST_OT'
};

export const RequestPartialTypes = {
  MORNING: 'MORNING',
  AFTERNOON: 'AFTERNOON',
  FULL_DAY: 'FULL_DAY',
};

export const RequestOtPartialTypes = {
  DAYTIME: 'DAYTIME',
  NIGHT: 'NIGHT',
};

export const otRequest = {
  COMPANY_OT: 'COMPANY_OT',
  CLIENT_OT: 'CLIENT_OT',
};

export const otRequestFrom = [
  {
    label: 'OT COMPANY',
    value: 'COMPANY_OT',
  },
  {
    label: 'OT CLIENT',
    value: 'CLIENT_OT',
  },
];

export const listRequestStatus = [
  { key: requestStatus.PENDING, text: requestStatus.PENDING, status: requestStatus.PENDING },
  { key: requestStatus.APPROVED, text: requestStatus.APPROVED, status: requestStatus.APPROVED },
  { key: requestStatus.REJECTED, text: requestStatus.REJECTED, status: requestStatus.REJECTED },
  { key: requestStatus.REVIEWED, text: requestStatus.REVIEWED, status: requestStatus.REVIEWED },
]