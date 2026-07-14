import { useEffect, useState } from 'react';
import { FormattedMessage } from 'umi';
import styles from '../../index.styles.less';
import moment from 'moment';
import { useParams } from 'umi';
import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { InfoCircleOutlined, MailOutlined, MobileOutlined, LineChartOutlined, UserOutlined } from '@ant-design/icons';
import { getOfferDetail } from '@/services/lotus/offer';
export type Params = {
  id: string;
};
const cvResult = () => {
  const [offer, setOffer] = useState<API.OfferListItem>();
  const cvId = useParams<Params>().id;
  useEffect(() => {
    getOfferDetail(cvId).then(response => {
      setOffer(response);
    })
  }, [cvId]);
  const columns: ColumnsType<any> = [
    {
      dataIndex: 'job',
      width: 100,
      align: "center",
      render: () => {
        return offer?.jobName
      }
    },
    {
      title: (
        <FormattedMessage
          id='pages.offer.evaluate'
          defaultMessage='Đánh giá CV'
        />
      ),
      dataIndex: `step`,
      children: [
        {
          title: 'HR',
          dataIndex: "step",
          width: 100,
          align: 'center',
          render: (_, record) => {
            return record?.roundResult?.map((v: any) => {
              if (v?.step === 1) {
                return (
                  <ul >
                    <li >
                      <FormattedMessage
                        id="pages.cv.information.status"
                        defaultMessage="Trạng thái"
                      />
                      : {v?.status}</li>
                    <li >
                      <FormattedMessage
                        id="pages.cv.information.description"
                        defaultMessage="Đánh giá"
                      />
                      : {v?.description}
                    </li>
                    <li >
                      <FormattedMessage
                        id="pages.cv.information.date"
                        defaultMessage="Thời gian"
                      />
                      : {moment(v?.updatedAt).format("DD/MM/YY HH:mm")}
                    </li>
                  </ul>
                )
              }
            })
          },
        },
        {
          title: 'PM',
          dataIndex: 'username',
          width: 100,
          align: 'center',
          render: (_, record) => {
            return record?.roundResult?.map((v: any) => {
              if (v?.step === 2) {
                return (
                  <ul >
                    <li >
                      <FormattedMessage
                        id="pages.cv.information.status"
                        defaultMessage="Trạng thái"
                      />
                      : {v?.status}</li>
                    <li >
                      <FormattedMessage
                        id="pages.cv.information.description"
                        defaultMessage="Đánh giá"
                      />
                      : {v?.description}
                    </li>
                    <li >
                      <FormattedMessage
                        id="pages.cv.information.date"
                        defaultMessage="Thời gian"
                      />
                      : {moment(v?.updatedAt).format("DD/MM/YY HH:mm")}
                    </li>
                  </ul>
                )
              }
            })
          },
        }
      ]
    },
    {
      title: 'INTERVIEW',
      dataIndex: 'status',
      width: 100,
      align: 'center',
      render: (_, record) => {
        return record?.roundResult?.map((v: any) => {
          if (v?.step === 3) {
            return (
              <ul>
                <li>
                  <FormattedMessage
                    id="pages.cv.information.status"
                    defaultMessage="Trạng thái"
                  />
                  : {v?.status}</li>
                <li>
                  <FormattedMessage
                    id="pages.cv.information.description"
                    defaultMessage="Đánh giá"
                  />
                  : {v?.description}
                </li>
                <li>
                  <FormattedMessage
                    id="pages.cv.information.date"
                    defaultMessage="Thời gian"
                  />
                  : {moment(v?.updatedAt).format("DD/MM/YY HH:mm")}
                </li>
              </ul>
            )
          }
        })
      }
    },
    {
      title: 'OFFERS',
      dataIndex: 'status',
      width: 100,
      align: 'center',
      render: (_, record) => {
        return record?.roundResult?.map((v: any) => {
          if (v?.step === 4) {
            return (
              <ul>
                <li>
                  <FormattedMessage
                    id="pages.cv.information.status"
                    defaultMessage="Trạng thái"
                  />
                  : {v?.status}</li>
                <li>
                  <FormattedMessage
                    id="pages.cv.information.description"
                    defaultMessage="Đánh giá"
                  />
                  : {v?.description}
                </li>
                <li >
                  <FormattedMessage
                    id="pages.cv.information.date"
                    defaultMessage="Thời gian"
                  />
                  : {moment(v?.updatedAt).format("DD/MM/YY HH:mm")}
                </li>
              </ul>
            )
          }
        })
      }
    },
  ];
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
        <Table rowKey="id" columns={columns} size="small" bordered dataSource={[offer] ?? []} />
      </div>
    </>
  )
};
export default cvResult;