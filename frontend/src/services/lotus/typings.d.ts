// @ts-ignore
/* eslint-disable */

declare namespace API {
  type CurrentUser = {
    companyName: ReactNode;
    name: ReactNode;
    startWorkDay: ReactNode;
    companyId: ReactNode;
    departmentName: ReactNode;
    position: ReactNode;
    department: ReactNode;
    gender: ReactNode;
    company: ReactNode;
    departmentId: ReactNode;
    department: string;
    team: ReactNode;
    standard: ReactNode;
    level: ReactNode;
    manager: ReactNode;
    id?: string;
    username?: string;
    avatar?: string;
    email?: string;
    address?: string;
    birthday?: Date;
    fullname?: string;
    phone?: string;
    note?: string;
    role?: string;
    isUseBackupPassword?: boolean;
    permissions?: string[];
    roleId?: number;
    userId?: string;
    contractId?: string;
    unreadCount?: any;
    isFirstLogin?: boolean;
  };

  type PageParams = {
    current?: number;
    pageSize?: number;
  };

  type RuleListItem = {
    key?: number;
    disabled?: boolean;
    href?: string;
    avatar?: string;
    name?: string;
    owner?: string;
    desc?: string;
    callNo?: number;
    status?: number;
    updatedAt?: string;
    createdAt?: string;
    progress?: number;
  };

  type RuleList = {
    data?: RuleListItem[];
    /** 列表的内容总数 */
    total?: number;
    success?: boolean;
  };

  type LoginParams = {
    username?: string;
    password?: string;
  };

  type RefreshTokenParams = {
    refreshToken?: string;
  };
  type LogoutParams = {
    token?: string;
  };

  type ErrorResponse = {
    /** 业务约定的错误码 */
    errorCode: string;
    /** 业务上的错误信息 */
    errorMessage?: string;
    /** 业务上的请求是否成功 */
    success?: boolean;
  };

  type NoticeIconList = {
    data?: NoticeIconItem[];
    /** 列表的内容总数 */
    total?: number;
    success?: boolean;
  };

  type NoticeIconItemType = 'notification' | 'message' | 'event';

  type NoticeIconItem = {
    id?: string;
    extra?: string;
    key?: string;
    read?: boolean;
    avatar?: string;
    title?: string;
    status?: string;
    datetime?: string;
    description?: string;
    type?: NoticeIconItemType;
    userId?: string;
    isRead?: boolean;
    title?: string;
    body?: string;
    data?: string;
    createdAt?: string;
  };

  type ResSuccess = {
    success?: boolean;
    data?: any;
  };

  type ResError = {
    msg?: string;
    data?: any;
  };
}
