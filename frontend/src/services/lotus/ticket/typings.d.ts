// @ts-ignore
/* eslint-disable */

declare namespace API {
  import { UploadFile } from "antd/es/upload/interface"
  type TicketListItem = {
    id?: string;
    userId?: string;
    user?: API.UserListItem;
    code?: string;
    licensePlates?: string;
    vehicle?: string;
    model?: string;
    color?: string;
    description?: string;
    currentRequest?: API.RequestTicketListItem;
    vehicleRegistrationImage?: string;
    citizenIdentificationImage?: string;
    requestTicketPivot?: any;
  };

  type TicketList = {
    data?: TicketListItem[];
    total?: number;
  };


  type TicketQueryParam = {
    id?: string;
    userId?: string;
    username?: string;
    code?: string;
    licensePlates?: string;
    description?: string;
    vehicle?: string;
    model?: string;
    color?: string;
    status?: string

    current?: number;
    pageSize?: number;
  };

  type TicketCreateForm = {
    userId?: string;
    code?: string;
    licensePlates?: string;
    vehicle?: string;
    model?: string;
    color?: string;
    description?: string;
    vehicleRegistrationImage?: string;
    citizenIdentificationImage?: string;
  };

  type TicketUpdate = {
    code?: string;
    userId?: string;
    licensePlates?: string;
    vehicle?: string;
    model?: string;
    color?: string;
    description?: string;
    vehicleRegistrationImage?: string;
    citizenIdentificationImage?: string;
  };

  type TicketHistoryListItem = {
    userId?: string;
    username?: string;
    ticketId?: string;
    requestTicketId?: string;
    requestTicket?: API.RequestTicketListItem;
    createdAt?: string;
  }
}
