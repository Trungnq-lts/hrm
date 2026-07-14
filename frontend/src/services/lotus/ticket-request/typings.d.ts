// @ts-ignore
/* eslint-disable */

declare namespace API {
  import { UploadFile } from "antd/es/upload/interface"
  type RequestTicketListItem = {
    id?: string;
    code?: string;
    userId?: string;
    user?: API.UserListItem;
    status?: string;
    type?: string;
    dueAt?: date;
    description?: string;
    licensePlates?: string;
    vehicle?: string;
    model?: string;
    color?: string;
    vehicleRegistrationImage?: string;
    citizenIdentificationImage?: string;
  }

  type RequestTicketList = {
    data?: RequestTicketListItem[];
    total?: number;
  };

  type RequestTicketQueryParams = {
    id?: string;
    userId?: string;
    username?: string;
    status?: string;
    type?: string;
    dueAt?: date;
    description?: string;
    licensePlates?: string;
    vehicle?: string;
    model?: string;
    color?: string;

    current?: number;
    pageSize?: number;
  }

  type RequestTicketCreateForm = {
    id?: string;
    userId?: string;
    status?: string;
    type?: string;
    dueAt?: date;
    description?: string;
    licensePlates?: string;
    vehicle?: string;
    model?: string;
    color?: string;
    vehicleRegistrationImage?: string;
    citizenIdentificationImage?: string;
  }

  type RequestTicketUpdateForm = {
    userId?: string;
    status?: string;
    type?: string;
    dueAt?: date;
    description?: string;
    licensePlates?: string;
    vehicle?: string;
    model?: string;
    color?: string;
    vehicleRegistrationImage?: string;
    citizenIdentificationImage?: string;
  }

}
