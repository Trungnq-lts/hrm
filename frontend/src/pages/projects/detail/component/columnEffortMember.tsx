import { AllocationStatus, ListAllocationStatus } from '@/consts/allocation';
import type { ProColumns } from '@ant-design/pro-table';
import { Col, Row } from 'antd';
import Tooltip from 'antd/es/tooltip';
import moment from 'moment';
import { FormattedMessage } from 'umi';
import styles from './effortMember.style.less';

moment.locale('en');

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

export const configColumns = (pa:{
  checkAccess: ACCESS.Check;
}) => {

  const mapStatus = new Map();
  if (ListAllocationStatus && ListAllocationStatus.length > 0) {
    for (const v of ListAllocationStatus) {
      mapStatus.set(`${v?.value}`, { text: `${v?.text}`, status: v?.status });
    }
  }

  const checkAllocation = (data?: API.ProjectAllocations[], day?: number) => {
    let totalEffort = 0;
    if (data && data.length > 0) {
      data.map((value?: any) => {
        totalEffort = parseFloat((totalEffort + value?.allocate[day! - 1]?.effort).toFixed(1));
      });
    }
    const rs = totalEffort < 1 ? false : true;
    return rs;
  };

  const getWeek = (day: number, month: number, year: number) => {
    const date = moment({ year, month: month - 1, day, hour : 1, minute :0, second : 0});
    const rs = date.format('ddd');
    return rs;
  };

  const checkDay = (value: any) => !(value === 'Sun' || value === 'Sat');

  const cols: ProColumns<API.UserAllocation>[] = [
    {
      title: <FormattedMessage id="pages.statisticalTable.allocate.month" defaultMessage="Tháng" />,
      hideInTable: true,
      dataIndex: 'month',
      valueType: 'dateMonth',
      initialValue: `${new Date().getFullYear()}-${new Date().getMonth() + 1 < 10 ? `0${new Date().getMonth() + 1}` : new Date().getMonth() + 1}`,
      filters: true,
      onFilter: true,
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
            <Row className={styles.memberTitle}>
              <Col span={3}>
                <div className={styles.userTitle}>
                  <h3>{record?.username}</h3>
                </div>
              </Col>
              <Col span={21}>
                <div className={styles.rowAllocation}>
                  {Array.from(Array(record?.days).keys()).map(
                    (value, index) => (
                      <div key={index} className={[styles.itemAllocation, styles.days].join(" ")} >
                        <div className={styles.dayAllocation}>D{value + 1}</div>
                        <div className={styles.dayAllocation}>{getWeek(value + 1, record?.month!, record?.year!)}</div>
                      </div>
                    )
                  )}
                </div>
              </Col>
            </Row>
            {record?.projectAllocation && record?.projectAllocation.map((projectAllocation, index) => (
              <Row key={index} className={styles.rowProjectAllocation}>
                <Col span={3}>
                  <div className={styles.projectTitle}>
                    <h3>{projectAllocation?.project}</h3>
                  </div>
                </Col>
                <Col span={21}>
                  <div className={styles.rowAllocation}>
                    {projectAllocation?.allocate && projectAllocation?.allocate.map((allocate, index) => (
                      <Tooltip key={index} title={index + 1} className={styles.itemAllocation} >
                        <div
                          className={!checkDay(getWeek(allocate?.day!, record?.month!, record?.year!))
                            ? [styles.dot, styles.weekend].join(" ")
                            : (checkAllocation(record?.projectAllocation, allocate?.day) || record?.unbill) ? [styles.dot, styles.allocation].join(" ") : [styles.dot, styles.unAllocation].join(" ")}
                          >
                          {
                            checkDay(getWeek(allocate?.day!, record?.month!, record?.year!))
                            && (<div className={styles.valueAllocation}>{allocate?.effort}</div>)
                          }
                        </div>
                      </Tooltip>
                    )
                    )}
                  </div>
                </Col>
              </Row>
            ))}
          </>
        );
      }
    }
  ];
  return cols;
};
