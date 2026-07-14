import { useEffect, useState } from 'react';
import { FormattedMessage, useParams } from 'umi';
import styles from '../../index.styles.less';
import { getOfferDetail } from '@/services/lotus/offer';
import { InfoCircleOutlined, LineChartOutlined, MailOutlined, MobileOutlined, UserOutlined } from '@ant-design/icons';
export type Params = {
  id: string;
};
const CVDetail = () => {
  const [offer, setOffer] = useState<API.OfferListItem>();
  const cvId = useParams<Params>().id;
  useEffect(() => {
    getOfferDetail(cvId).then(data => {
      setOffer(data);
    })
  }, [cvId]);
  return (
    <>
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
      </div>
      <div>
        {offer?.cv?.cvs &&
          <div style={{ width: '100%', height: 'auto' }}>
            <iframe
              style={{ width: "100%", height: "900px" }}
              src={offer?.cv?.cvs}
              title='title'
            />
          </div>
        }
        {offer?.cv?.certificaties &&
          <div style={{ width: '100%' }}>
            <iframe
              style={{ width: "100%", height: "900px" }}
              src={offer?.cv?.certificaties}
              title='title'
            />
          </div>
        }
      </div>
    </>
  )
};
export default CVDetail;
