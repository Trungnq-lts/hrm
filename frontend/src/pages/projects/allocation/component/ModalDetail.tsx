import { Col, Modal, Row, Tooltip } from "antd"
import React from "react"
import { Link, useIntl } from "umi";
import styles from '../style.less';
import { ROUTES } from "@/consts/route";
import { requestType } from "@/consts/request";
import { isWorkingDay, getDayWorking } from "@/utils/timeWeek";

export type ModalProps = {
  data?: any,
  modalVisible: boolean;
  onCancel: () => void;
  userId?: string;
}
const ModalDetail: React.FC<ModalProps> = ({
  data: data,
  modalVisible,
  onCancel,
  userId,
}) => {
  const intl = useIntl();
  const effortOfHoliday = -1;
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

  const title = intl.formatMessage(
    {
      id: 'pages.project.allocation.titleDetail',
      defaultMessage: 'Chi tiết allocation của {username}',
    },
    { username: data?.username })

  return <>
    <Modal
      visible={modalVisible}
      width="90%"
      cancelText='Close'
      okText
      onCancel={() => {
        onCancel();
      }}
      title={<div style={{fontWeight: '450', fontSize: '25px', marginLeft: '10.5%'}}>{title}</div>}
    >
      <div className={styles.modalContent}>
        <Row className={styles.memberTitle}>
          <Col span={3}>
            <div className={styles.userTitle}>
              <h3>{data?.username}</h3>
            </div>
          </Col>
          <Col span={21}>
            <div className={styles.rowAllocation}>
              {Array.from(Array(data?.days).keys()).map((value, index) => (
                <div key={index} className={[styles.itemAllocation, styles.days].join(' ')}>
                  <div className={styles.dayAllocation}>D{value + 1}</div>
                  <div className={styles.dayAllocation}>
                    {getDayWorking(value + 1, data?.month!, data?.year!)}
                  </div>
                </div>
              ))}
            </div>
          </Col>
        </Row>
        {data?.userId === userId && data?.projectAllocation &&
          data?.projectAllocation.map((projectAllocation: API.ProjectAllocations, index: number) => (
            <Row key={index} className={styles.rowProjectAllocation}>
              <Col span={3}>
                <div className={styles.projectTitle}>
                  <h3 className={styles.valueAllocation}>{projectAllocation?.projectId ?
                    <Link to={`${ROUTES.PROJECTS}${projectAllocation?.projectId}`}>{projectAllocation?.project}</Link> : projectAllocation?.project}
                  </h3>
                  {projectAllocation?.projectId && projectAllocation?.ots && projectAllocation?.ots.length > 0 &&
                  <h3 className={styles.valueAllocation}>{projectAllocation.ots[0].type}</h3>}
                  {projectAllocation?.projectId && projectAllocation?.leaves && projectAllocation?.leaves.length > 0 &&
                  <h3 className={styles.valueAllocation}>{projectAllocation.leaves[0].type}</h3>}
                </div>
              </Col>

              <Col span={21}>
                <div className={styles.rowAllocation}>
                  {projectAllocation?.allocate &&
                    projectAllocation?.allocate.map((allocate, index) => (
                      <Tooltip key={index} title={index + 1} className={styles.itemAllocation}>
                        {allocate.effort === effortOfHoliday || !isWorkingDay(getDayWorking(allocate?.day!, data?.month!, data?.year!))
                          ?
                          <div className={[styles.dot, styles.weekend].join(' ')}>
                            <div className={styles.valueAllocation}></div>
                          </div>
                          :
                          <div
                            className={
                              (checkAllocation(data?.projectAllocation, allocate?.day) || data?.unbill)
                                ? [styles.dot, styles.allocation].join(' ')
                                : [styles.dot, styles.unAllocation].join(' ')
                            }>
                            {isWorkingDay(
                              getDayWorking(allocate?.day!, data?.month!, data?.year!),
                            ) && (
                                <div className={styles.valueAllocation}>{allocate?.effort}</div>
                              )}
                          </div>
                        }

                        {projectAllocation?.ots && projectAllocation?.ots.length > 0 &&
                        projectAllocation.ots[0].type === requestType.OT ? (
                          <div
                            className={[styles.dot, styles.weekend, styles.valueAllocation].join(' ')}
                            style={projectAllocation?.ots[0]?.allocate[index]?.effort ? { background: '#52c41a' } : {}}>
                            <div className={styles.valueAllocation}>{projectAllocation?.ots[0]?.allocate[index]?.effort || ''}</div>
                          </div>
                        ) : null}

                        {projectAllocation?.leaves && projectAllocation?.leaves.length > 0 &&
                        projectAllocation.leaves[0].type === requestType.LEAVE ? (
                          <div
                            className={[styles.dot, styles.weekend, styles.valueAllocation].join(' ')}
                            style={projectAllocation?.leaves[0].allocate[index]?.effort ? { background: 'red' } : {}}>
                            {isWorkingDay(
                              getDayWorking(projectAllocation?.leaves[0]?.allocate[index]?.day!, data?.month!, data?.year!),
                            ) && (
                                <div className={styles.valueAllocation}>{projectAllocation?.leaves[0]?.allocate[index]?.effort || ''}</div>
                              )}
                          </div>
                        ) : null}

                      </Tooltip>
                    ))}
                </div>
              </Col>
            </Row>
          ))}
        {data?.userId === userId && data?.leaveNotAllocate && data?.leaveNotAllocate?.projectId && data?.leaveNotAllocate?.allocate?.length > 0 &&
          <Row key={data?.leaveNotAllocate?.projectId} className={styles.rowProjectAllocation}>
            <Col span={3}>
                <div className={styles.projectTitle}>
                  <h3 className={styles.valueAllocation}>{data?.leaveNotAllocate?.name}</h3>
                </div>
            </Col>
            <Col span={21}>
                <div className={styles.rowAllocation}>
                  {data?.leaveNotAllocate?.allocate &&
                    data?.leaveNotAllocate?.allocate.map((allocate:any, index:any) => (
                      <Tooltip key={index} title={index + 1} className={styles.itemAllocation}>
                        <div
                          className={[styles.dot, styles.weekend, styles.valueAllocation].join(' ')}
                          style={allocate.effort ? { background: 'red' } : {}}>
                          {isWorkingDay(
                            getDayWorking(allocate?.day!, data?.month!, data?.year!),
                          ) && (
                              <div className={styles.valueAllocation}>{allocate?.effort || ''}</div>
                            )}
                        </div>

                      </Tooltip>
                    ))}
                </div>
              </Col>
          </Row>}
      </div>
    </Modal >
  </>
}


export default ModalDetail;
