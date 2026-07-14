import moment from 'moment';
import { FormValueType } from './components/CreateUpdateForm';

export const convertDataCreate = (v: FormValueType , ): API.HolidayCreateForm => {
  const re: API.HolidayCreateForm = {
    type: v?.type,
    description: v?.description,
    startAt: moment(v?.dateRange[0]).format('yyyy-MM-DD'),
    endAt: moment(v?.dateRange[1]).format('yyyy-MM-DD'),
  };

  return re;
};

export const convertDataUpdate = (v: FormValueType): API.HolidayCreateForm => {
  const re: API.HolidayCreateForm = {
    type: v?.type,
    description: v?.description,
    startAt: moment(v?.dateRange[0]).format('yyyy-MM-DD'),
    endAt: moment(v?.dateRange[1]).format('yyyy-MM-DD'),
  };

  return re;
};
