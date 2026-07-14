// @ts-ignore
/* eslint-disable */

declare namespace API {
  type UserWorkingHourItem = {
    id?: string;
    userId?: string;
    startAt?: string;
    endAt?: string;
    startWorkingHour?: string;
    endWorkingHour?: string;
    user?: API.UserListItem;
  }

  type UserWorkingHourList = {
    data?: UserWorkingHourItem[];
    total?: number;
  }

  type UserWorkingHourParam = {
    id?: string;
    userId?: string;
    startAt?: string;
    endAt?: string;
    startWorkingHour?: string;
    endWorkingHour?: string;
  }
}
