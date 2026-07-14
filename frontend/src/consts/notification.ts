export enum ENotification {
  APPROVE_TILE = 'Approve ngay nghi',
  APPPROVE_BODY = 'Bạn đã được chấp nhận ngày nghỉ ở dự án {projectTitle} trong ngày {startAt} đến {endAt}',
  JOBREQUEST_TITLE = 'Tạo mới job request',
  JOBREQUEST_BODY = '{username} đã tạo 1 job-request {title} với level {level}',
  CLOSE_PROJECT_TITLE = 'Close project',
  CLOSE_PROJECT_BODY = 'Dự án {projectTitle} sẽ được đóng kể từ ngày {endAt}. Vui lòng thêm alocate cho thành viên vào dự án khác',
};

export enum NotificationType {
  REQUEST_LEAVE = 'request_leave',
  JOB_REQUEST = 'job_request',
  CLOSE_PROJECT = 'close_project',
  REQUEST_TICKET = 'request_ticket'
}

export enum NotificationStatus {
  SAVED = 'SAVED',
  SENDED = 'SENDED'
}

export enum NotificationType {
  COMPANY='COMPANY',
  ALL='ALL',
  DEPARTMENT='DEPARTMENT',
  CUSTOMIZATION='CUSTOMIZATION'
}

export const listNotificationType = ['ALL','COMPANY','DEPARTMENT','CUSTOMIZATION']

export const defaultTopicName = 'LTS_GROUP'