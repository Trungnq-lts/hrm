
export const requestTicketStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
};

export const listRequestTicketStatus = [
  { key: requestTicketStatus.PENDING, text: requestTicketStatus.PENDING, status: requestTicketStatus.PENDING },
  { key: requestTicketStatus.APPROVED, text: requestTicketStatus.APPROVED, status: requestTicketStatus.APPROVED },
  { key: requestTicketStatus.REJECTED, text: requestTicketStatus.REJECTED, status: requestTicketStatus.REJECTED },
]

export const TypeProvideRequestTicket = {
  NEW_PROVIDE: 'PROVIDE',
  UPDATE_PROVIDE: 'UPDATE_PROVIDE',
}

export const TypeReturnRequestTicket = {
  LEAVE_COMPANY: 'LEAVE_COMPANY',
  NOT_USING_VEHICLE: 'NOT_USING_VEHICLE',
  OTHER_TYPE_RETURN: 'OTHER_TYPE_RETURN',
  RETURN: 'RETURN',
}

export const TypeRequestTicket = {
  RETURN: 'RETURN',
  PROVIDE:'PROVIDE'
}


export const usingTicketStatus = {
  USING: 'USING',
  UNUSED: 'UNUSED',
  DESTROY: 'DESTROY',
};