import React, { useEffect, useState } from 'react';
import { Col, Row, Statistic, Card, DatePicker } from 'antd';
import { CaretUpOutlined, CaretDownOutlined } from '@ant-design/icons';
import { FormattedMessage, useModel } from 'umi';

import { getDays, getOffDays } from '@/services/lotus/me';

import stylesHeader from './headerDashboard.less';
import TableProject from './components/TableProject/TableProject';
import TableRequest from './components/TableRequest/TableRequest';
import ModalShowListError from './components/ModalShowListError/ModalShowListError';
import Statistical from './allocation';
import moment from 'moment';
import ModalShowListRequest from './components/ModalShowListError/ModalShowListRequest';
import access from '@/access';

const VIEW_PM  = 24;
const VIEW_MEMBER  = 12;

const Dashboard: React.FC = () => {
  const [dataDays, setDataDays] = useState<any>();
  const [dataOffDays, setDataOffDays] = useState<any>();
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);

  // get data days and off-days of me
  const [days, setDays] = useState<() => Promise<API.Days>>();
  const [offDays, setOffDays] = useState<() => Promise<API.OffDays>>();
  useEffect(() => {
    async function fetchOffDayAPI() {
      const days = await getDays(date);
      const offDays = await getOffDays(date);
      setDays(days);
      setOffDays(offDays);
    }
    fetchOffDayAPI();
  }, [date]);

  const fetchOffDays = async () => {
    const value = Promise.resolve(offDays);
    await value.then((data) => {
      setDataOffDays(data);
    });
  };

  const fetchDays = async () => {
    const value = Promise.resolve(days);
    await value.then((data) => {
      setDataDays(data);
    });
  };

  fetchDays();
  fetchOffDays();
  const month = new Date(date).getMonth() + 1;

  //   Detailed information about the number of working days and the number of days off in the month of the member
  return (
    <Row gutter={{ xs: 8, sm: 16, md: 24, lg: 32 }}>
      {/* the number of working days */}
      <Col xs={24} sm={24} md={12} lg={12}>
        <Card
          headStyle={{ fontSize: 30 }}
          title={
            <>
            <FormattedMessage
              id="dashboard.header.title.work"
              defaultMessage="Số công trong tháng"
              />
            </>
          }
          style={{ marginBottom: '5em' }}
        >
          <Row gutter={{ xs: 8, sm: 16, md: 16, lg: 16 }}>
            <Col xs={24} sm={24} md={24} lg={12}>
              <Statistic
                title={
                  <span className={stylesHeader.titleNumberWorkday}>
                    {
                      <FormattedMessage
                        id="dashboard.header.total.workday"
                        defaultMessage="Tổng số ngày công theo allocate trong tháng"
                      />
                    }
                    <span> {month} ({<FormattedMessage
                      id="dashboard.header.total.workdayTip"
                      defaultMessage="Đã bao gồm Leave và OT"
                    />})
                    </span>
                  </span>
                }
                value={Number.isInteger(dataDays?.actualDays) ? dataDays?.actualDays : dataDays?.actualDays.toFixed(1)}
                valueStyle={{ color: '#52c41a', fontSize: 50 }}
              />
            </Col>
            <Col xs={24} sm={24} md={24} lg={12}>
              <div className={stylesHeader.numberDay}>
                <span>
                  {
                    <FormattedMessage
                      id="dashboard.header.total.normalday"
                      defaultMessage="Số ngày làm việc bình thường"
                    />
                  }
                  <span className={stylesHeader.spanNumber}>: {dataDays?.normalDays}</span>
                </span>
              </div>

              <div className={stylesHeader.numberDay}>
                <span>
                  {
                    <FormattedMessage
                      id="dashboard.header.total.overtime"
                      defaultMessage="Số ngày công OT "
                    />
                  }
                  <span>
                    <span className={stylesHeader.spanNumber}>: {dataDays?.otDays}</span>{' '}
                    <CaretUpOutlined style={{ color: '#52c41a' }} />
                  </span>{' '}
                </span>
              </div>

              <div className={stylesHeader.numberDay}>
                <span>
                  {
                    <FormattedMessage
                      id="dashboard.header.total.totalOtHours"
                      defaultMessage="Số giờ OT"
                    />
                  }
                  <span className={stylesHeader.spanNumber}>: {Number.isInteger(dataDays?.totalOtHours) ? dataDays?.totalOtHours : dataDays?.totalOtHours.toFixed(1)}</span>
                </span>
              </div>

              <div className={stylesHeader.numberDay}>
                <span>
                  {
                    <FormattedMessage
                      id="dashboard.header.total.totalWorkHours"
                      defaultMessage="Số giờ làm việc trong tháng"
                    />
                  }
                  <span className={stylesHeader.spanNumber}>: {Number.isInteger(dataDays?.totalWorkHours) ? dataDays?.totalWorkHours : dataDays?.totalWorkHours.toFixed(1)}</span>
                </span>
              </div>

              <div className={stylesHeader.numberDay}>
                <span>
                  {
                    <FormattedMessage
                      id="dashboard.header.total.standard"
                      defaultMessage="Số ngày công chuẩn"
                    />
                  }
                  <span className={stylesHeader.spanNumber}>: {dataDays?.workDays}</span>
                </span>
              </div>
            </Col>
          </Row>
        </Card>
      </Col>

      {/* The number of days on leave */}
      <Col xs={24} sm={24} md={12} lg={12}>
        {/* days off */}
        <Card
          headStyle={{ fontSize: 30 }}
          title={
            <FormattedMessage id="dashboard.header.title.dayoff" defaultMessage="Số ngày nghỉ" />
          }
          style={{ marginBottom: '5em' }}
        >
          <Row gutter={{ xs: 8, sm: 16, md: 16, lg: 16 }}>
            <Col xs={24} sm={24} md={24} lg={12}>
              <Statistic
                title={
                  <span className={stylesHeader.titleNumberWorkday}>
                    <FormattedMessage
                      id="dashboard.header.total.current.dayoff"
                      defaultMessage="Số ngày nghỉ hiện tại trong tháng"
                    />
                    <span> {month} ({<FormattedMessage
                      id="dashboard.header.total.current.unpaidAndPaid"
                      defaultMessage="Có lương / không lương"
                    />})
                    </span>
                  </span>
                }
                valueRender={() => <div>
                  <span style={{ color: '#1890ff', fontSize: 50 }}>{dataOffDays?.offDaysInMonthPaid ?? 0}</span> / <span style={{ color: '#f5222d', fontSize: 50 }}>{dataOffDays?.offDaysInMonthUnpaid ?? 0}</span>
                </div>}
                valueStyle={{ color: 'gray', fontSize: 50 }}
              />
            </Col>
            <Col xs={24} sm={24} md={24} lg={12}>
              <div className={stylesHeader.numberDay}>
                <span>
                  <FormattedMessage
                    id="dashboard.header.total.current.golate"
                    defaultMessage="Số ngày đi muộn / về sớm"
                  />
                  <span>
                    <span className={stylesHeader.spanNumber}>: {`${dataOffDays?.notOnTimes ?? 0} / ${dataOffDays?.soon ?? 0}`}</span>
                    <CaretDownOutlined style={{ color: '#f5222d' }} />
                    <span>{dataOffDays?.listError && dataOffDays?.listError.length > 0 && <ModalShowListError values={dataOffDays?.listError} />}</span>
                  </span>
                </span>
              </div>
              <div className={stylesHeader.numberDay}>
                <span>
                  <FormattedMessage
                    id="dashboard.header.title.dayoff"
                    defaultMessage="Số ngày nghỉ"
                  />
                  <span>
                    <span className={stylesHeader.spanNumber}>: {dataOffDays?.totalOffDays ?? 0}</span>
                    <span>{dataOffDays?.listError && dataOffDays?.countLeaveRequest?.length > 0 && <ModalShowListRequest values={dataOffDays?.countLeaveRequest} />}</span>
                  </span>
                </span>
              </div>

              <div className={stylesHeader.numberDay}>
                <span>
                  <FormattedMessage
                    id="dashboard.header.total.current.compensatory.day"
                    defaultMessage="Ngày nghỉ bù OT còn lại"
                  />
                  <span className={stylesHeader.spanNumber}>: {dataOffDays?.offOTDays}</span>
                </span>
              </div>

              <div className={stylesHeader.numberDay}>
                <span>
                  <FormattedMessage
                    id="dashboard.header.total.current.compensatory.day.year"
                    defaultMessage="Ngày nghỉ phép năm còn lại"
                  />
                  <span className={stylesHeader.spanNumber}>: {dataOffDays?.remainingDays}</span>
                </span>
              </div>
              {dataOffDays?.reserveOffDays > 0 &&
                <div className={stylesHeader.numberDay}>
                  <span>
                    <FormattedMessage
                      id="dashboard.header.total.current.reserveOffDays"
                      defaultMessage="Ngày nghỉ phép được bảo lưu"
                    />
                    <span className={stylesHeader.spanNumber}>: {dataOffDays?.reserveOffDays}</span>
                  </span>
                </div>}
              {dataOffDays?.reserveOffOtDays > 0 &&
                <div className={stylesHeader.numberDay}>
                  <span>
                    <FormattedMessage
                      id="dashboard.header.total.current.reserveOffOtDays"
                      defaultMessage="Ngày nghỉ bù OT được bảo lưu"
                    />
                    <span className={stylesHeader.spanNumber}>: {dataOffDays?.reserveOffOtDays}</span>
                  </span>
                </div>}
            </Col>
          </Row>
        </Card>
      </Col>
      <Col span={24}>
        <Statistical />
      </Col>
      <Col span={checkAccess?.createAllocation ? VIEW_PM : VIEW_MEMBER} style={{ marginTop: 20 }}>
        <TableProject />
      </Col>
      <Col span={checkAccess?.createAllocation ? VIEW_PM : VIEW_MEMBER} style={{ marginTop: 20 }}>
        <TableRequest />
      </Col>
    </Row>
  );
};

export default Dashboard;
