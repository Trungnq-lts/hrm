import { useEffect, useState, useMemo } from 'react';
import { FormattedMessage, useParams } from 'umi';
import { getCVById } from '@/services/lotus/cv';
import styles from './index.styles.less';
import moment from 'moment';
import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { InfoCircleOutlined, MailOutlined, MobileOutlined, BarChartOutlined } from '@ant-design/icons';
export type Params = {
  id: string;
};
export type UpdateFormProps = {
  modalVisible: boolean;
  values?: Partial<API.CvListItem> | undefined;

};
export type Props = {
  cvId: string | undefined;
}
const CvInformation = (props: Props) => {
  const id = useParams<Params>().id;
  const [cv, setCV] = useState<API.CvListItem>();
  useEffect(() => {
    getCVById(id).then(data => {
      setCV(data);
    })
  }, [id]);
  const listData = useMemo(() => {
    return cv?.candidates?.filter((v: any) => v?.cvId === id)
  }, [cv])
  interface DataType {
    [x: string]: any;
  }
  const columns: ColumnsType<DataType> = [
    {
      title: '',
      width: 100,
      align: "center",
      render: (_, record) => {
        if (record?.cvId === id) {
          return record?.jobName
        }
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.candidate.table.evaluate.v"
          defaultMessage="Đánh giá CV"
        />
      ),
      children: [
        {
          title: 'HR',
          width: 100,
          align: 'center',
          render: (_, record) => {
            const hrData = record?.roundResults?.find((roundResult: API.CvListItem) => roundResult?.step === 1)
            if (hrData != null) {
              return (
                <ul >
                  <li >
                    <FormattedMessage
                      id="pages.cv.information.status"
                      defaultMessage="status"
                    />
                    : {hrData?.status}</li>
                  <li >
                    <FormattedMessage
                      id="pages.cv.information.description"
                      defaultMessage="danh gia"
                    />
                    : {hrData?.description}
                  </li>
                  <li >
                    <FormattedMessage
                      id="pages.cv.information.date"
                      defaultMessage="thoi gian"
                    />
                    : {moment(hrData?.createdAt).format("DD/MM/YY ")}
                  </li>
                </ul>
              )
            }

          },

        },
        {
          title: 'PM',
          width: 100,
          align: 'center',
          render: (_, record) => {
            const interviewsData = record?.roundResults?.find((roundResult: API.CvListItem) => roundResult?.step === 3)
            if (interviewsData != null) {
              return (
                <ul >
                  <li >
                    <FormattedMessage
                      id="pages.cv.information.status"
                      defaultMessage="status"
                    />
                    : {interviewsData?.status}</li>
                  <li >
                    <FormattedMessage
                      id="pages.cv.information.description"
                      defaultMessage="danh gia"
                    />
                    : {interviewsData?.description}
                  </li>
                  <li >
                    <FormattedMessage
                      id="pages.cv.information.date"
                      defaultMessage="thoi gian"
                    />
                    : {moment(interviewsData?.createdAt).format("DD/MM/YY ")}
                  </li>
                </ul>
              )
            }
          }
        }
      ]
    },
    {
      title: 'INTERVIEW',
      width: 100,
      align: 'center',
      render: (_, record) => {
        const interviewsData = record?.roundResults?.find((roundResult: API.CvListItem) => roundResult?.step === 3)
        if (interviewsData != null) {
          return (
            <ul >
              <li >
                <FormattedMessage
                  id="pages.cv.information.status"
                  defaultMessage="status"
                />
                : {interviewsData?.status}</li>
              <li >
                <FormattedMessage
                  id="pages.cv.information.description"
                  defaultMessage="danh gia"
                />
                : {interviewsData?.description}
              </li>
              <li >
                <FormattedMessage
                  id="pages.cv.information.date"
                  defaultMessage="thoi gian"
                />
                : {moment(interviewsData?.createdAt).format("DD/MM/YY ")}
              </li>
            </ul>
          )
        }
      }
    },
    {
      title: 'OFFERS',
      width: 100,
      align: 'center',
      render: (_, record) => {
        const pmOffers = record?.roundResults?.find((roundResult: API.CvListItem) => roundResult?.step === 4)
        if (pmOffers != null) {
          return (
            <ul >
              <li >
                <FormattedMessage
                  id="pages.cv.information.status"
                  defaultMessage="status"
                />
                : {pmOffers?.status}</li>
              <li >
                <FormattedMessage
                  id="pages.cv.information.description"
                  defaultMessage="danh gia"
                />
                : {pmOffers?.description}
              </li>
              <li >
                <FormattedMessage
                  id="pages.cv.information.date"
                  defaultMessage="thoi gian"
                />
                : {moment(pmOffers?.createdAt).format("DD/MM/YY ")}
              </li>
            </ul>
          )
        }
      }
    },
  ];
  return (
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
                  defaultMessage="Vi Tri Ung Tuyen"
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
      <Table columns={columns} size="small" bordered dataSource={listData} />
    </>
  )
};
export default CvInformation;