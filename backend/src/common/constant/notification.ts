export enum ENotification {
  APPROVE_LEAVE_TITLE = 'Approve leave request',
  APPPROVE_LEAVE_BODY = 'You have been accepted to take a day off at project {projectTitle} from {startAt} to {endAt}',
  JOB_REQUEST_TITLE = 'Create job request',
  JOB_REQUEST_BODY = '{username} created a job request {title} with level {level}',
  REJECT_JOB_REQUEST_TITLE = 'Reject job request',
  REJECT_JOB_REQUEST_BODY = 'Your job request {title} - {level} has been rejected',
  CLOSE_PROJECT_TITLE = 'Close project',
  CLOSE_PROJECT_BODY = 'Project {projectTitle} will close from {endAt}. Please add allocate for members to other projects',
  APPROVE_OT_TITLE = 'Approve ot request',
  APPPROVE_OT_BODY = 'You have been accepted to request ot at project {projectTitle} from {startAt} to {endAt}',
};

export enum NotificationType {
  REQUEST_LEAVE = 'request_leave',
  REQUEST_OT = 'request_ot',
  JOB_REQUEST = 'job_request',
  REJECT_JOB_REQUEST = 'reject_job_request',
  CLOSE_PROJECT = 'close_project',
  NOTIFICATION = 'notification',
  REQUEST_TICKET = 'request_ticket'
}

export enum NotificationTimeKeepingType {
  REQUEST_CONFIRM = 'requests_confirm',
  REQUEST_REJECT = 'requests_reject'
}

export enum ENotificationTimeKeeping {
  CONFIRM_TITTLE = 'Confirm timekeeping request',
  CONFIRM_BODY = 'you have been accepted to reason {reason} date {time}',
  REJECT_TITTLE = 'Reject timekeeping request',
  REJECT_BODY = ' your timekeeping request "{reason}" date {time} has been rejected with note "{adminNote}"'
}

export const CloseProjectTitle = "Đóng dự án";
export const ApproveTitle = "Chấp thuận yêu cầu"

export const generateNotificationBodyApprove = (type: string, projectName: string) => {
  return `Yêu cầu ${type} của bạn ở dự án ${projectName} đã được chấp thuận`
}

export const generateNotificationBodyCloseProject = (projectName: string, closeDate: string) => {
  return `Dự án ${projectName} đóng lại từ ngày ${closeDate}, vui lòng phân bổ thành viên trong dự án vào các dự án  khác`
}

export enum ENotificationTicket {
  CONFIRM_PROVIDE_TITTLE = 'Confirm request for provide ticket',
  CONFIRM_PROVIDE_BODY = 'Your request for provide ticket have been accepted at date {createdAt}',
  REJECT_PROVIDE_TITTLE = 'Reject request for provide ticket',
  REJECT_PROVIDE_BODY = 'Your request for provide ticket at date {createdAt} has been rejected with note: {note}',

  CONFIRM_RETURN_TITTLE = 'Confirm request for return ticket',
  CONFIRM_RETURN_BODY = 'Your request for return ticket have been accepted at date {createdAt}',
  REJECT_RETURN_TITTLE = 'Reject request for return ticket',
  REJECT_RETURN_BODY = 'Your request for return ticket at date {createdAt} has been rejected with note: {note}'
}

export const generateTicketNotificationBodyRejectProvide = (createdAt: string, note: string) => {
  return `Your request for provide ticket at date ${createdAt} has been rejected with note: ${note}`
}

export const generateTicketNotificationBodyConfirmProvide = (createdAt: string) => {
  return `Your request for provide ticket at date ${createdAt} has been approved`
}

export const generateTicketNotificationBodyRejectReturn = (createdAt: string, note: string) => {
  return `Your request for return ticket at date ${createdAt} has been rejected with note: ${note}`
}

export const generateTicketNotificationBodyConfirmReturn = (createdAt: string) => {
  return `Your request for return ticket at date ${createdAt} has been approved`
}