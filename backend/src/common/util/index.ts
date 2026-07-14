import { add, differenceInBusinessDays, getDate, getMonth, getYear } from "date-fns";
import { RequestPartialTypes } from "@Constant/request";

const DAY_OF_WEEK = {
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6,
};

export const getWorkDaysInWeek = (startDate: any, endDate: any) => {
  let count = 0;
  const curDate = +startDate;
  while (curDate <= +endDate) {
    const dayOfWeek = new Date(curDate).getDay();
    const isWeekend = dayOfWeek === DAY_OF_WEEK.SATURDAY || dayOfWeek === DAY_OF_WEEK.SUNDAY;
    if (!isWeekend) {
      count++;
    }
  }
  return count;
};

export const uniqByKeepFirst = (arr, key) => {
  const seen = new Set();
  return arr.filter(v => (seen.has(key(v)) ? false : seen.add(key(v))));
};

export const uniqByKeepLast = (arr, key) => {
  return [...new Map(arr.map(v => [key(v), v])).values()];
};

export const getUniqueListBy = (arr, key) => [
  ...new Map(arr.map(item => [item[key], item])).values(),
];

export const fetchRangeTimeLargest = (allocations = []) => {
  const times = allocations.map(({ startAt, endAt }) => ({ startAt, endAt }));
  return times.reduce(
    (acc, cur) => {
      const obj = { startAt: null, endAt: null };
      obj.startAt = Date.parse(acc.startAt) <= Date.parse(cur.startAt) ? acc.startAt : cur.startAt;
      obj.endAt =
        Date.parse(acc.endAt) >= Date.parse(cur.endAt)
          ? (obj.endAt = acc.endAt)
          : (obj.endAt = cur.endAt);
      return obj;
    },
    { startAt: null, endAt: null },
  );
};

export const fetchDatesInRangeTime = ({ startAt, endAt }, effort = 0) => {
  const date = new Date(startAt?.getTime());
  const dates = [];
  while (date <= endAt) {
    const day = new Date(date)
    dates.push({ date: new Date(date), effort });
    date.setDate(date.getDate() + 1);
  }
  return dates.filter(v => v && !isWeekend(new Date(v?.date)));
};

export const isWeekend = (day: Date) => (day.getDay() === DAY_OF_WEEK.SATURDAY) || (day.getDay() === DAY_OF_WEEK.SUNDAY)

export const toCamelCase = (str = '') => {
  if (str && str.length > 0) {
    const toUpper = raw => raw.slice(0, 1).toUpperCase() + raw.slice(1).toLowerCase()
    str = str.split(' ').map((s = '') => toUpper(s.trim())).join(' ').replace(/  +/g, ' ');
  }
  return str
}

export const convertDateStartAtAndEndAt = (start: Date, end: Date, partialDay: string) => {
  if (partialDay === RequestPartialTypes.FULL_DAY) {
    start.setHours(0);
    start.setMinutes(0);
    start.setSeconds(0);

    end.setHours(23);
    end.setMinutes(59);
    end.setSeconds(59);
  }

  if (partialDay === RequestPartialTypes.MORNING) {
    start.setHours(8);
    start.setMinutes(30);
    start.setSeconds(0);

    end.setHours(12);
    end.setMinutes(0);
    end.setSeconds(0);
  }

  if (partialDay === RequestPartialTypes.AFTERNOON) {
    start.setHours(13);
    start.setMinutes(0);
    start.setSeconds(0);

    end.setHours(17);
    end.setMinutes(30);
    end.setSeconds(0);
  }
  return { startAt: start, endAt: end };
}

export const isSameDay = (dateLeft: Date, dateRight: Date) => {
  return (getYear(dateLeft) === getYear(dateRight)
    && getMonth(dateLeft) === getMonth(dateRight)
    && getDate(dateLeft) === getDate(dateRight))
}

export const isValidDate = (date) => {
  return date instanceof Date && !isNaN(date.getTime());
}

export const isValidJson = (str) => {
  try {
    JSON.parse(str);
  } catch (e) {
    return false;
  }
  return true;
}


/**
     * calculate the number of days that overlap between two-three time periods
     * @param startDate1 
     * @param endDate1 
     * @param startDate2 
     * @param endDate2 
     */
export const getOverlapPeriodTime = (startDate1: Date, endDate1: Date, startDate2: Date, endDate2: Date, startDate3?: Date, endDate3?: Date) => {
  const startTime1 = startDate1.getTime();
  const endTime1 = endDate1.getTime();
  const startTime2 = startDate2.getTime();
  const endTime2 = endDate2.getTime();
  if (startTime1 <= startTime2) {
    if (endTime1 >= startTime2 && endTime1 <= endTime2) {
      return startDate3 && endDate3 ?
       getOverlapPeriodTime(startDate2, endDate1, startDate3, endDate3)
        : differenceInBusinessDays(add(endDate1, { days: 1 }), startDate2);
    } else if (endTime1 > endTime2) {
      return startDate3 && endDate3 ?
       getOverlapPeriodTime(startDate2, endDate2, startDate3, endDate3)
        : differenceInBusinessDays(add(endDate2, { days: 1 }), startDate2);
    } else {
      return 0;
    }
  } else if (startTime1 > startTime2 && startTime1 < endTime2) {
    if (endTime1 <= endTime2) {
      return startDate3 && endDate3 ?
       getOverlapPeriodTime(startDate1, endDate1, startDate3, endDate3)
        : differenceInBusinessDays(add(endDate1, { days: 1 }), startDate1);
    } else if (endTime1 > endTime2) {
      return startDate3 && endDate3 ?
       getOverlapPeriodTime(startDate1, endDate2, startDate3, endDate3)
        : differenceInBusinessDays(add(endDate2, { days: 1 }), startDate1);
    } else {
      return 0;
    }
  } else {
    return 0;
  }
}