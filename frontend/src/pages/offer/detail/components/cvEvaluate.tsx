import { useEffect, useState } from 'react';
import { FormattedMessage } from 'umi';
import styles from '../../index.styles.less';
import { useParams } from 'umi';
import { InfoCircleOutlined, MailOutlined, MobileOutlined, UserOutlined, CarryOutOutlined, CalendarOutlined, LineChartOutlined, AlignLeftOutlined } from '@ant-design/icons';
import { getEvaluateById, getOfferDetail } from '@/services/lotus/offer';
import moment from 'moment';
import { Progress } from 'antd';
export type Params = {
  id: string;
};
const cvEvaluate = () => {
  const [offer, setOffer] = useState<API.OfferListItem>();
  const [dataScore, setDataScore] = useState<any>();
  const cvId = useParams<Params>().id;
  useEffect(() => {
    getOfferDetail(cvId).then(data => {
      setOffer(data);
    })
    getEvaluateById(cvId).then(data => {
      setDataScore(data);
    })
  }, [cvId]);
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div style={{ width: '43%' }}>
          <div style={{ fontSize: "20px", width: "100%" }}>
            <UserOutlined style={{ marginRight: "1%" }} />
            <b>
              <FormattedMessage
                id="pages.offer.detail.name"
                defaultMessage="Ứng viên"
              />
            </b>
            <span style={{ fontWeight: "bold" }}>: {offer?.cv?.name}</span>
          </div>
          <div style={{ margin: "20px auto", display: "flex" }}>
            <div style={{ width: "50%" }}>
              <div className={styles.labelDetail}>
                <InfoCircleOutlined style={{ marginRight: "1%" }} />
                {
                  <FormattedMessage
                    id="pages.cv.detail.nominee"
                    defaultMessage="Vị trí ứng tuyển"
                  />
                }
                <span>: {offer?.cv?.position} </span>
              </div>
              <div className={styles.labelDetail} style={{ paddingTop: '8px' }}>
                <LineChartOutlined style={{ marginRight: "1%" }} />
                {
                  <FormattedMessage
                    id="pages.add-request.detail.level"
                    defaultMessage="Trình độ"
                  />
                }
                <span>: {offer?.cv?.level}</span>
              </div>
            </div>
            <div style={{ width: "50%" }}>
              <div>
                <div className={styles.labelDetail}>
                  <MobileOutlined style={{ marginRight: "1%" }} />
                  {
                    <FormattedMessage
                      id="pages.offer.detail.phone"
                      defaultMessage="Phone"
                    />
                  }
                  <span>: {offer?.cv?.phone} </span>
                </div>
              </div>
              <div>
                <div className={styles.labelDetail} style={{ paddingTop: '8px' }}>
                  <MailOutlined style={{ marginRight: "1%" }} />
                  {
                    <FormattedMessage
                      id="pages.cv.detail.email"
                      defaultMessage="Email"
                    />
                  }
                  <span>: {offer?.cv?.email}</span>
                </div>
              </div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid #b9b8b8' }}>
            <div style={{ paddingTop: '20px' }}>
              <div>
                <div className={styles.labelDetail} style={{ paddingTop: '7px' }}>
                  <UserOutlined style={{ marginRight: "1%" }} />
                  {
                    <FormattedMessage
                      id="pages.offer.detail.assessor"
                      defaultMessage="Người đánh giá"
                    />
                  }
                  <span>: {dataScore?.name} </span>
                </div>
              </div>
              <div>
                <div className={styles.labelDetail} style={{ paddingTop: '7px' }}>
                  <CarryOutOutlined style={{ marginRight: "1%" }} />
                  {
                    <FormattedMessage
                      id="pages.cv.detail.status"
                      defaultMessage="Trạng thái"
                    />
                  }
                  <span>: {dataScore?.status}</span>
                </div>
              </div>
            </div>
            <div>
              <div>
                <div className={styles.labelDetail} style={{ paddingTop: '7px' }}>
                  <CalendarOutlined style={{ marginRight: "1%" }} />
                  {
                    <FormattedMessage
                      id="pages.offer.detail.date"
                      defaultMessage="Ngày đánh giá"
                    />
                  }
                  <span>: {dataScore?.createdAt ? moment(dataScore?.createdAt as string).format('DD-MM-YYYY hh:MM') : ''}</span>
                </div>
              </div>
            </div>
            <div>
              <div>
                <div className={styles.labelDetail} style={{ paddingTop: '7px' }}>
                  <AlignLeftOutlined style={{ marginRight: "1%" }} />
                  {
                    <FormattedMessage
                      id="pages.offer.detail.content"
                      defaultMessage="Nội dung đánh giá"
                    />
                  }
                </div>
                <div style={{ padding: "10px 10px 0px 20px" }}>
                  {dataScore?.description}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div style={{ width: '53%' }}>
          <div style={{ paddingLeft: '5px' }}>
            <div>
              <h2><b>
                <FormattedMessage
                  id="pages.offer.detail.skill"
                  defaultMessage="Kĩ năng"
                />
              </b></h2>
            </div>
            <div style={{ borderTop: '1px solid #b9b8b8' }}>
              <div style={{ paddingTop: '5px' }}>
                {dataScore?.evaluates?.map((x: any) => (
                  <div style={{ paddingTop: '10px' }}>
                    <div style={{ width: '105px' }}>
                      <h4><b>{x.name}</b></h4>
                    </div>
                    <div style={{ width: '800px', marginTop: '-10px' }}>
                      <Progress
                        format={(x: any) => <b>{x / 10} / 10</b>}
                        percent={x.score * 10}
                        strokeLinecap="square"
                        strokeWidth={10} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
};
export default cvEvaluate;