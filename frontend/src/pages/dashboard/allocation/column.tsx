import { ROUTES } from '@/consts/route';
import type { ProColumns } from '@ant-design/pro-table';
import { Col, Row } from 'antd';
import Tooltip from 'antd/es/tooltip';
import moment from 'moment';
import { FormattedMessage, Link } from 'umi';
import styles from './style.less';

moment.locale('en');

export const configColumns = () => {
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
    const date = moment({ year, month: month - 1, day, hour: 1, minute: 0, second: 0 });
    const rs = date.format('ddd');
    return rs;
  };
  const checkDay = (value: any) => {
    if (value === 'Sun' || value === 'Sat') {
      return false;
    }
    return true;
  };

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
                    <h3>{projectAllocation?.projectId ? 
                      <Link to={`${ROUTES.PROJECTS}${projectAllocation?.projectId}`}>{projectAllocation?.project}</Link> : projectAllocation?.project}</h3>
                  </div>
                </Col>
                <Col span={21}>
                  <div className={styles.rowAllocation}>
                    {projectAllocation?.allocate && projectAllocation?.allocate.map((allocate, index) => (
                      <Tooltip key={index} title={index + 1} className={styles.itemAllocation} >
                        {allocate.effort != undefined && allocate.effort >= 0 ? <div
                          className={!checkDay(getWeek(allocate?.day!, record?.month!, record?.year!))
                            ? [styles.dot, styles.weekend].join(" ")
                            : checkAllocation(record?.projectAllocation, allocate?.day) ? [styles.dot, styles.allocation].join(" ") : [styles.dot, styles.unAllocation].join(" ")}>
                          {
                            checkDay(getWeek(allocate?.day!, record?.month!, record?.year!))
                            && (<div className={styles.valueAllocation}>{allocate?.effort}</div>)
                          }
                        </div> : <div
                          className={[styles.dot, styles.weekend].join(" ")}>
                          {
                            <div className={styles.valueAllocation}></div>
                          }
                        </div>}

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
