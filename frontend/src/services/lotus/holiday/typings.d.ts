// @ts-ignore
/* eslint-disable */

declare namespace API {
  type HolidayListItem = {
    id?: String;
    startAt?: String;
    endAt?: String;
    type?: String;
    description?: String;
    deletedAt?: String;
    updatedAt?: String;
    createdAt?: String;
    dateRange?: Array;
  };

  type HolidayList = {
    data?: HolidayListItem[];
    total?: number;
  };

  type HolidayQueryParams = {
    id?: String;
    startAt?: String;
    endAt?: String;
    type?: String;
    description?: String;
    deletedAt?: String;
    updatedAt?: String;
    createdAt?: String;
    current?: number;
    pageSize?: number;
  };

  type HolidayCreateForm = {
    startAt?: String;
    endAt?: String;
    type?: String;
    description?: String;
    dateRange?: Array;
  };

  type HolidayUpdateForm = {
    startAt?: String;
    endAt?: String;
    dateRange?: Array;
    type?: String;
    description?: String;
  };
}
