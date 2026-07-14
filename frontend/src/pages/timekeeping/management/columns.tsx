import type { ProColumns } from '@ant-design/pro-table';
import moment from 'moment';

import { FormattedMessage } from 'umi';

export const configColumns = (pa: {
  checkAccess: ACCESS.Check;
  fetchDepartment: any;
  listCompanies:any;
}): ProColumns<API.TimeKeepingListItem>[] => {

  const convertTime = (timeLeft: number, timeRight: number, isLunch: boolean) => {
    const time = timeLeft - timeRight;
    let sec = time / 1000;
    let min = Math.floor(sec / 60);
    sec = sec - min * 60;
    let hour = Math.floor(min / 60);
    min = min - hour * 60;
    const result = (isLunch ? hour - 1 : hour) + ':' + ((min < 10) ? `0${min}` : min) + ':' + ((sec < 10) ? `0${sec}` : sec);
    return result
  }
  const departmentMap = new Map();
  if (pa?.fetchDepartment && pa?.fetchDepartment.length > 0) {
    for (const v of pa?.fetchDepartment) {
      departmentMap.set(`${v?.name}`, { text: `${v?.code}`, status: v?.code });
    }
  }
  const companyMap = new Map();
  if(pa?.listCompanies && pa?.listCompanies.length > 0){
    for (const c of pa?.listCompanies) {
      companyMap.set(`${c?.name}`, c?.code)
    }
  }
  const cols: ProColumns<API.TimeKeepingListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.account"
          defaultMessage="Tên đăng nhập"
        />
      ),
      dataIndex: 'username',
    },
    {
      title: (
        <FormattedMessage
          id="pages.department.table.nameCompany"
          defaultMessage="Tên công ty"
        />
      ),
      valueType:'select',
      fieldProps:{
        showSearch:true
      },
      dataIndex: 'company',
      valueEnum:companyMap
    },
    {
      title: (
        <FormattedMessage
          id="pages.department.table.name"
          defaultMessage="Tên phòng ban"
        />
      ),
      valueType:'select',
      fieldProps:{
        showSearch:true
      },
      dataIndex: 'department',
      valueEnum:departmentMap,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.checkIn"
          defaultMessage="Month"
        />
      ),
      valueType: 'dateMonth',
      dataIndex: 'inAt',
      initialValue: moment(new Date()).format('yyyy-MM'),
      render: (_, value) =>
        value?.inAt ? moment(value?.inAt as string).format('DD-MM-YYYY HH:mm:ss') : '-',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.checkOut"
          defaultMessage="Check out"
        />
      ),
      valueType: 'dateMonth',
      dataIndex: 'outAt',
      search: false,
      render: (_, value) =>
        value?.outAt ? moment(value?.outAt as string).format('DD-MM-YYYY HH:mm:ss') : '-',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.workingTime"
          defaultMessage="WorkingTime"
        />
      ),
      valueType: 'dateMonth',
      dataIndex: 'outAt',
      search: false,
      render: (_, value) => {
        const inAt = moment(value?.inAt as string).format('MM-DD-YYYY HH:mm:ss');
        let timeIn = new Date(inAt).getTime();
        const outAt = value?.outAt as string;
        let timeOut = new Date(outAt).getTime();
        const lunchStart = value?.inAt ? new Date(value?.inAt) : new Date(); lunchStart.setHours(12); lunchStart.setMinutes(0); lunchStart.setSeconds(0);
        const timeLunchStart = lunchStart.getTime();
        const lunchEnd = value?.inAt ? new Date(value?.inAt) : new Date(); lunchEnd.setHours(13); lunchEnd.setMinutes(0); lunchEnd.setSeconds(0);
        const timeLunchEnd = lunchEnd.getTime();
        let isLunch = false;
        let time = '-';
        if (value?.inAt && value?.outAt) {
          if ((timeIn > timeLunchEnd && timeOut > timeLunchEnd) || (timeIn < timeLunchStart && timeOut < timeLunchStart)) {
            time = convertTime(timeOut, timeIn, isLunch)
          }
          if (timeIn < timeLunchStart && timeOut > timeLunchStart && timeOut < timeLunchEnd) {
            time = convertTime(timeLunchStart, timeIn, isLunch)
          }
          if (timeOut > timeLunchEnd && timeIn > timeLunchStart && timeIn < timeLunchEnd) {
            time = convertTime(timeOut, timeLunchEnd, isLunch)
          }
          if (timeIn < timeLunchStart && timeOut > timeLunchEnd) {
            isLunch = true;
            time = convertTime(timeOut, timeIn, isLunch)
          }
        }

        return <>{time}</>
      }
    }
  ];
  return cols;
};
