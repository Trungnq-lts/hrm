import { FormValueType, RecallFormValueType } from './components/UpdateTicket';

export const convertDataCreateUpdate = (v: FormValueType): API.TicketListItem => {
  let userId: any = '';

  v.userId?.key && typeof v?.userId !== 'string' ? userId = v?.userId?.key : userId = v?.userId || '';

  const re: API.TicketListItem = {
    userId,
    code: v?.code,
    licensePlates: v?.licensePlates,
    vehicle: v?.vehicle,
    model: v?.model,
    color: v?.color,
    description: v?.description,
    vehicleRegistrationImage: v?.vehicleRegistrationImage,
    citizenIdentificationImage: v?.citizenIdentificationImage,
  };
  return re;
};

export const convertDataCreateRecall = (value: RecallFormValueType, id?: string): API.RequestTicketCreateForm => {

  const re: API.RequestTicketCreateForm = {
    userId: value?.userId,
    status: value?.status,
    type: value?.type,
    dueAt: value?.dueAt,
    description: value?.description,
    licensePlates: value?.licensePlates,
    vehicle: value?.vehicle,
    model: value?.model,
    color: value?.color,
    vehicleRegistrationImage: value?.vehicleRegistrationImage,
    citizenIdentificationImage: value?.citizenIdentificationImage,
  };
  return re;
};