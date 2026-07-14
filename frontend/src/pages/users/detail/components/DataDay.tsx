import { useEffect, useState } from 'react';
import { Col, Row, Statistic, Card, DatePicker } from 'antd';
import { CaretUpOutlined, CaretDownOutlined } from '@ant-design/icons';
import { FormattedMessage } from 'umi';
import { getDays, getOffDays } from '@/services/lotus/user';
import ModalShowListError from '@/pages/dashboard/components/ModalShowListError/ModalShowListError';
import moment from 'moment';

type props = {
  user: API.UserListItem;
}

const DataDayUser = ({ user }: props) => {
  const [dataDays, setDataDays] = useState<any>();
  const [dataOffDays, setDataOffDays] = useState<any>();
  const [userId, setUserId] = useState(user?.id);
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));

  // get data days and off-days of user
  const [days, setDays] = useState<() => Promise<API.UserDays>>();
  const [offDays, setOffDays] = useState<() => Promise<API.UserOffDays>>();
  useEffect(() => {
    async function fetchDays() {
      if (userId) {
        const dataDays = await getDays(userId, date);
        setDataDays(dataDays);
      }
    }
    async function fetchOffDays() {
      if (userId) {
        const dataOffDays = await getOffDays(userId, date);
        setDataOffDays(dataOffDays);
      }
    }
    fetchDays();
    fetchOffDays();
  }, [date]);

  const fetchOffDays = async () => {
    const value = Promise.resolve(offDays);
    await value.then((data) => {
      setDataOffDays(dataOffDays);
    });
  };

  const fetchDays = async () => {
    const value = Promise.resolve(days);
    await value.then((data) => {
      setDataDays(dataDays);
    });
  };

  fetchDays();
  fetchOffDays();
  const month = new Date(date).getMonth() + 1;

  //   Detailed information about the number of working days and the number of days off in the month of the member
  return (
    <Row gutter={{ xs: 8, sm: 16, md: 24, lg: 32 }}>
      <Col span={24} style={{ marginBottom: 20 }}>
        <div>
          <span>{<FormattedMessage id="dashboard.header.selectMonth" defaultMessage="Chọn tháng hiển thị" />}  </span>
          <DatePicker
            style={{ marginLeft: '10px' }}
            picker="month"
            defaultValue={moment(new Date())}
            onChange={(e) => {
              setDate(moment(e).format("YYYY-MM-DD"))
            }} />
        </div>
      </Col>
      {/* the number of working days */}
      <Col xs={24} sm={24} md={12} lg={12}>
        <Card
          headStyle={{ fontSize: 30 }}
          title={
            <FormattedMessage
              id="dashboard.header.title.work"
              defaultMessage="Số công trong tháng"
            />
          }
          style={{ marginBottom: '2em' }}
        >
          <Row gutter={{ xs: 8, sm: 16, md: 16, lg: 16 }}>
            <Col xs={24} sm={24} md={24} lg={12}>
              <Statistic
                title={
                  <span >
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
                value={Number.isInteger(dataDays?.actualDays) ? dataDays?.actualDays : dataDays?.actualDays.toFixed(4)}
                valueStyle={{ color: '#52c41a', fontSize: 50 }}
              />
            </Col>
            <Col xs={24} sm={24} md={24} lg={12}>
              <div >
                <span>
                  {
                    <FormattedMessage
                      id="dashboard.header.total.normalday"
                      defaultMessage="Số ngày làm việc bình thường"
                    />
                  }
                  <span >: {dataDays?.normalDays}</span>
                </span>
              </div>

              <div >
                <span>
                  {
                    <FormattedMessage
                      id="dashboard.header.total.overtime"
                      defaultMessage="Số ngày công OT "
                    />
                  }
                  <span>
                    <span >: {dataDays?.otDays}</span>{' '}
                    <CaretUpOutlined style={{ color: '#52c41a' }} />
                  </span>{' '}
                </span>
              </div>

              <div >
                <span>
                  {
                    <FormattedMessage
                      id="dashboard.header.total.standard"
                      defaultMessage="Số ngày công chuẩn"
                    />
                  }
                  <span>: {dataDays?.workDays}</span>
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
          style={{ marginBottom: '2em' }}
        >
          <Row gutter={{ xs: 8, sm: 16, md: 16, lg: 16 }}>
            <Col xs={24} sm={24} md={24} lg={12}>
              <Statistic
                title={
                  <span >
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
              <div>
                <span>
                  <FormattedMessage
                    id="dashboard.header.total.current.golate"
                    defaultMessage="Số ngày đi muộn / về sớm"
                  />
                  <span>
                    <span>: {`${dataOffDays?.notOnTimes ?? 0} / ${dataOffDays?.soon ?? 0}`}</span>
                    <CaretDownOutlined style={{ color: '#f5222d' }} />
                    <span>{dataOffDays?.listError && dataOffDays?.listError.length > 0 && <ModalShowListError values={dataOffDays?.listError} />}</span>
                  </span>
                </span>
              </div>

              <div>
                <span>
                  <FormattedMessage
                    id="dashboard.header.total.current.compensatory.day"
                    defaultMessage="Ngày nghỉ bù OT còn lại"
                  />
                  <span>: {dataOffDays?.offOTDays}</span>
                </span>
              </div>

              <div>
                <span>
                  <FormattedMessage
                    id="dashboard.header.total.current.compensatory.day.year"
                    defaultMessage="Ngày nghỉ phép năm còn lại"
                  />
                  <span>: {dataOffDays?.remainingDays}</span>
                </span>
              </div>
              {dataOffDays?.reserveOffDays > 0 &&
                <div>
                  <span>
                    <FormattedMessage
                      id="dashboard.header.total.current.reserveOffDays"
                      defaultMessage="Ngày nghỉ phép được bảo lưu"
                    />
                    <span>: {dataOffDays?.reserveOffDays}</span>
                  </span>
                </div>}
              {dataOffDays?.reserveOffOtDays > 0 &&
                <div>
                  <span>
                    <FormattedMessage
                      id="dashboard.header.total.current.reserveOffOtDays"
                      defaultMessage="Ngày nghỉ bù OT được bảo lưu"
                    />
                    <span >: {dataOffDays?.reserveOffOtDays}</span>
                  </span>
                </div>}
            </Col>
          </Row>
        </Card>
      </Col>
    </Row>
  );
};

export default DataDayUser;