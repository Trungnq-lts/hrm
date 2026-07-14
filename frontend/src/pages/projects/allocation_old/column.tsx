import type { ProColumns } from '@ant-design/pro-table';
import Tooltip from 'antd/es/tooltip';
import { FormattedMessage } from 'umi';
import styles from './style.less';

export type DayAllocation = {
  day: number;
  effort: number;
};

export type ProjectAllocations = {
  project: string;
  allocate: DayAllocation[];
};

export type UserAllocation = {
  username: string;
  projectAllocation: ProjectAllocations[];
  month: number;
};
export type UserAllocationParam = {
  month?: number;
  pageSize?: number;
  current?: number;
  keyword?: string;
  username?: string;
  project?: string;
};

const week = [
  {
    id: 2,
    value: 'Mon',
  },
  {
    id: 3,
    value: 'Tue',
  },
  {
    id: 4,
    value: 'Wed',
  },
  {
    id: 5,
    value: 'Thu',
  },
  {
    id: 6,
    value: 'Fri',
  },
  {
    id: 7,
    value: 'Sat',
  },
  {
    id: 1,
    value: 'Sun',
  },
];

export const configColumns = () => {
  const checkAllocation = (data: ProjectAllocations[], day: number) => {
    let totalEffort = 0;
    data.map((value) => {
      totalEffort += value.allocate[day - 1]?.effort;
    });
    const rs = totalEffort < 1 ? false : true;
    return rs;
  };

  const getWeek = (day: number, month: number) => {
    let date = new Date();
    date.setDate(day);
    date.setMonth(month - 1);
    //date.setFullYear(2022);
    let rs = week.find((o) => o.id === date.getDay() + 1)?.value;
    return rs;
  };
  const checkDay = (value: any) => {
    if (value === 'Sun' || value === 'Sat') {
      return false;
    }
    return true;
  };

  const cols: ProColumns<UserAllocation>[] = [
    {
      title: <FormattedMessage id="pages.statisticalTable.allocate.month" defaultMessage="Tháng" />,
      hideInTable: true,
      dataIndex: 'month',
      valueType: 'dateMonth',
      initialValue: `2022-${new Date().getMonth()+1 < 10 ? `0${new Date().getMonth()+1}` : new Date().getMonth()+1 }`,
      filters: true,
      onFilter: true,
      
      // valueEnum: {
      //   1: {
      //     text: 'Tháng 1',
      //     value: 1,
      //   },
      //   2: {
      //     text: 'Tháng 2',
      //     value: 2,
      //   },
      //   3: {
      //     text: 'Tháng 3',
      //     value: 3,
      //   },
      //   4: {
      //     text: 'Tháng 4',
      //     value: 4,
      //   },
      //   5: {
      //     text: 'Tháng 5',
      //     value: 5,
      //   },
      //   6: {
      //     text: 'Tháng 6',
      //     value: 6,
      //   },
      //   7: {
      //     text: 'Tháng 7',
      //     value: 7,
      //   },
      //   8: {
      //     text: 'Tháng 8',
      //     value: 8,
      //   },
      //   9: {
      //     text: 'Tháng 9',
      //     value: 9,
      //   },
      //   10: {
      //     text: 'Tháng 10',
      //     value: 10,
      //   },
      //   11: {
      //     text: 'Tháng 11',
      //     value: 11,
      //   },
      //   12: {
      //     text: 'Tháng 12',
      //     value: 12,
      //   },
      // },
    },
    {
      title: (
        <FormattedMessage id="pages.statisticalTable.allocate.account" defaultMessage="Tài khoản" />
      ),
      dataIndex: 'username',
    },
    {
      title: (
        <FormattedMessage id="pages.statisticalTable.allocate.project" defaultMessage="Dự án" />
      ),
      hideInTable: true,
      dataIndex: 'project',
    },

    {
      title: (
        <FormattedMessage
          id="pages.statisticalTable.allocate.statistical"
          defaultMessage="Thống kê"
        />
      ),
      search: false,
      render: (_, record) => {
        return (
          <>
            {record?.projectAllocation.map((projectAllocation, index) => (
              <div key={index} style={{ margin: '20px 0px' }}>
                <h2>{projectAllocation?.project}</h2>
                <div className={styles.rowAllocation}>
                  {projectAllocation?.allocate.map((allocate, index) => (
                    <div key={index} className={styles.itemAllocation}>
                      <div className={styles.dayAllocation}>D{allocate?.day}</div>
                      <div className={styles.dayAllocation}>
                        {getWeek(allocate?.day, record?.month)}
                      </div>
                      <Tooltip key={index} title={index + 1}>
                        <span
                          className={
                            !checkDay(getWeek(allocate?.day, record?.month))
                              ? styles.dotDisable
                              : checkAllocation(record?.projectAllocation, allocate?.day)
                              ? styles.dotAllocate
                              : styles.dotUnAllocate
                          }
                        >
                          {checkDay(getWeek(allocate?.day, record?.month)) && (
                            <div className={styles.valueAllocation}>{allocate?.effort}</div>
                          )}
                        </span>
                      </Tooltip>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </>
        );
      },
    },
  ];
  return cols;
};
