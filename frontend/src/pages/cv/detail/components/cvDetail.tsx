import { useEffect, useState } from 'react';
import { Col, Row, Card } from 'antd';
import { FormattedMessage } from 'umi';
import EvaluatesForm from './EvalutesForm';
import { getCVById } from '@/services/lotus/cv';
import styles from './index.styles.less';
import { InfoCircleOutlined, MailOutlined, MobileOutlined, BarChartOutlined } from '@ant-design/icons';
export type Params = {
  id: string;
};
type Props = {
  cvId: string | undefined;
  candidateId: string | undefined;
}
const CVDetail = (props: Props) => {
  const [cv, setCV] = useState<API.CvListItem>();
  const { cvId, candidateId } = props;
  useEffect(() => {
    if (cvId) {
      getCVById(cvId).then(data => {
        setCV(data);
      })
    }
  }, [cvId]);
  return (
    <Row gutter={{ xs: 8, sm: 16, md: 24, lg: 32 }}>
      <Col xs={18} sm={6} md={7} lg={17}>
        <>
          <h1 style={{ fontSize: "30px", fontWeight: "bold" }}>{cv?.name}</h1>
          <div className='information' style={{ margin: "20px auto", display: "flex" }}>
            <div style={{ width: "20%" }}>
              <div className={styles.width}>
                <div className={styles.labelDetail}>
                  <InfoCircleOutlined style={{ marginRight: "1%" }} />
                  {
                    <FormattedMessage
                      id="pages.cv.detail.nominee"
                      defaultMessage="Vị trí ứng tuyển"
                    />
                  }
                  <span>: {cv?.position} </span>
                </div>
              </div>
              <div className={styles.width}>
                <div className={styles.labelDetail}>
                  <BarChartOutlined style={{ marginRight: "1%" }} />
                  {
                    <FormattedMessage
                      id="pages.cv.detail.experience"
                      defaultMessage="Năm kinh nghiệm"
                    />
                  }
                  <span>: {cv?.level}</span>
                </div>
              </div>
            </div>
            <div style={{ width: "20%" }}>
              <div className={styles.width}>
                <div className={styles.labelDetail}>
                  <MobileOutlined style={{ marginRight: "1%" }} />
                  {
                    <FormattedMessage
                      id="pages.cv.detail.numberphone"
                      defaultMessage="Số điện thoại"
                    />
                  }
                  <span>: {cv?.phone} </span>
                </div>
              </div>
              <div className={styles.width}>
                <div className={styles.labelDetail}>
                  <MailOutlined style={{ marginRight: "1%" }} />
                  {
                    <FormattedMessage
                      id="pages.cv.detail.email"
                      defaultMessage="Email "
                    />
                  }
                  <span>: {cv?.email}</span>
                </div>
              </div>
            </div>
          </div>
        </>
        {cv?.cvs ? 
          cv?.cvs.map((cv: any) => {
            return <>
              <Row style={{ marginTop: '5em' }}>
                <Col span={24}>
                  <div style={{ width: '100%' }}>
                    <iframe
                      style={{ width: "100%", height: "800px" }}
                      src={cv}
                      title='title'
                    />
                  </div>
                </Col>
              </Row>
            </>
          }): null
        }
        {cv?.certificaties ? 
          cv?.certificaties.map((cer: any) => {
            return <>
              <Row style={{ marginTop: '5em' }}>
                <Col span={24}>
                  <div style={{ width: '100%' }}>
                    <iframe
                      style={{ width: "100%", height: "800px" }}
                      src={cer}
                      title='title'
                    />
                  </div>
                </Col>
              </Row>
            </>
          }): null
        }
      </Col>
      <Col xs={6} sm={18} md={17} lg={7}>
        <Card
          headStyle={{ fontSize: 30 }}
          title={
            <FormattedMessage id="pages.cv.detail.Evaluate" defaultMessage="Đánh giá" />
          }
          style={{ marginBottom: '5em' }}
        >
          <Row>
            <Col span={24}>
              <EvaluatesForm
                cvId={cvId}
                candidateId={candidateId}
                data={cv}
                onSubmit={function (values: Partial<API.CvListItem>, cb: () => void): Promise<void> {
                throw new Error('Function not implemented.');
                }}
                modalVisible={false} id={''} />
            </Col>
          </Row>
        </Card>
      </Col>
    </Row>
  );
};
export default CVDetail;

