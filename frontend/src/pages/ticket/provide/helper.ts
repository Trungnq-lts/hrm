import { FormValueType } from './components/CreateUpdateRequest';

export const convertDataCreate = (value: FormValueType, id?: string): API.RequestTicketCreateForm => {

  const re: API.RequestTicketCreateForm = {
    userId: id,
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

export const convertDataUpdate = (value: FormValueType): API.RequestTicketUpdateForm => {

  const re: API.RequestTicketUpdateForm = {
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