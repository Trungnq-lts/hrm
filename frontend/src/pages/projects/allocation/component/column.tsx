import { requestType } from '@/consts/request';
import { ROUTES } from '@/consts/route';
import { Button, Col, Row } from 'antd';
import Tooltip from 'antd/es/tooltip';
import { ColumnType } from 'antd/lib/table';
import moment from 'moment';
import { FormattedMessage, Link } from 'umi';
import styles from '../style.less';
import { isWorkingDay, getDayWorking } from '@/utils/timeWeek';

moment.locale('en');

interface Props {
  handleSelected: (record: API.RequestListItem) => void
}
const effortOfHoliday = -1;
export const configColumns = ({ handleSelected }: Props) => {
  const checkAllocation = (data?: API.ProjectAllocations[], day?: number) => {
    let totalEffort = 0;
    if (data && data.length > 0) {
      for (const value of data) {
        if (value?.isDaily || !day) continue;
        const effort = value?.allocate?.[day - 1]?.effort ?? 0;
        totalEffort = parseFloat((totalEffort + effort)?.toFixed(1));
      }
    }
    return !(totalEffort < 1);
  };

  const cols: ColumnType<API.UserAllocation>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.statisticalTable.allocate.statistical"
          defaultMessage="Thống kê"
        />
      ),
      render: (_, record) => {
        return (
          <>
            <Row className={styles.memberTitle}>
              <Col span={3}>
                <div className={styles.userTitle}>
                  <h3><Link to={`${ROUTES.USER_DETAIL}${record?.userId}`}>{record?.username}</Link></h3>
                  <h6> {record.lever} </h6>
                </div>
              </Col>
              <Col span={21}>
                <div className={styles.rowAllocation}>
                  {Array.from(Array(record?.days).keys()).map((value, index) => (
                    <div key={index} className={[styles.itemAllocation, styles.days].join(' ')}>
                      <div className={styles.dayAllocation}>D{value + 1}</div>
                      <div className={styles.dayAllocation}>
                        {getDayWorking(value + 1, record?.month!, record?.year!)}
                      </div>
                    </div>
                  ))}
                </div>
              </Col>
            </Row>
            {record?.projectAllocation &&
              record?.projectAllocation.map((projectAllocation, index) => (
                <Row key={index} className={styles.rowProjectAllocation}>
                  <Col span={3}>
                    {projectAllocation?.projectId ?
                      <div className={styles.projectTitle}>
                        <h3>
                          <Link to={`${ROUTES.PROJECTS}${projectAllocation?.projectId}`}>{projectAllocation?.project}</Link>
                        </h3>
                      </div> :
                      projectAllocation.project !== requestType.LEAVE &&
                        projectAllocation.project !== requestType.OT ?
                        <div className={styles.projectTitle}>
                          <h3>
                            {projectAllocation?.project}
                          </h3>
                        </div> :
                        null}
                  </Col>

                  <Col span={21}>
                    <div className={styles.rowAllocation}>
                      {projectAllocation?.allocate &&
                        projectAllocation?.allocate.map((allocate, index) => (
                          <Tooltip key={index} title={index + 1} className={styles.itemAllocation}>
                            {projectAllocation?.project !== requestType.LEAVE && projectAllocation?.project !== requestType.OT && (
                              allocate.effort === effortOfHoliday || !isWorkingDay(getDayWorking(allocate?.day!, record?.month!, record?.year!)) ?
                                <div className={[styles.dot, styles.weekend].join(' ')}>
                                  <div className={styles.valueAllocation}></div>
                                </div>
                                : <div
                                  className={
                                    (checkAllocation(record?.projectAllocation, allocate?.day) || record?.unbill)
                                      ? [styles.dot, styles.allocation].join(' ')
                                      : [styles.dot, styles.unAllocation].join(' ')
                                  }>
                                  {isWorkingDay(
                                    getDayWorking(allocate?.day!, record?.month!, record?.year!),
                                  ) && (
                                      <div className={styles.valueAllocation}>{allocate?.effort}</div>
                                    )}
                                </div>
                            )}
                          </Tooltip>
                        ))}
                    </div>
                  </Col>
                </Row>
              ))}
            <Button
              className={styles.button}
              onClick={() => {
                handleSelected({ ...record })
              }}
              type='primary'
            >
              Details
            </Button>
          </>
        );
      },
    },
  ];
  return cols;
};
