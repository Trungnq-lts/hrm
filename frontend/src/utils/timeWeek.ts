import moment from "moment";

export const getDayWorking = (day: number, month: number, year: number) => {
  const date = moment({ year, month: month - 1, day, hour: 1, minute: 0, second: 0 });
  const rs = date.format('ddd');
  return rs;
};

export const isWorkingDay = (value: any) => !(value === 'Sun' || value === 'Sat');