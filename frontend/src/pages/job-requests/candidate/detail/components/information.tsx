import { useEffect, useMemo, useState } from 'react';
import { FormattedMessage } from 'umi';
import { getCVById } from '@/services/lotus/cv';
import styles from './index.styles.less';
import moment from 'moment';
import { useParams } from 'umi';
import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { InfoCircleOutlined, MailOutlined, MobileOutlined, BarChartOutlined } from '@ant-design/icons';
export type Props = {
  cvId: string | undefined;
}
export type Params = {
  id: string;
};
const CvInformation = (props: Props) => {
  const { cvId } = props;
  const [cv, setCV] = useState<API.CvListItem>();
  const [roundResult, setRoundResult] = useState<API.CvListItem>([]);
  const id = useParams<Params>().id;
  useEffect(() => {
    if (cvId) {
      getCVById(cvId).then(data => {
        setCV(data);
      })
      getCVById(cvId).then(response => {
        setRoundResult(response)
      })
    }
  }, [id]);
  const listData = useMemo(()=>{
    return cv?.candidates?.filter((v:any)=> v?.id === id) 
  },[cv]) 
  
  const columns: ColumnsType<API.CvListItem> = [
    {
      title: '',
      width: 100,
      align: "center",
      render: () => listData?.map((v:any)=>v?.jobName)
    },
    {
      title:  (
        <FormattedMessage
          id="pages.candidate.table.evaluate.cv"
          defaultMessage="Đánh giá Cv"
        />
      ),
      children: [
        {
          title: 'HR',
          width: 100,
          align: 'center',
          render: (_, record)=> {
            const hrData = record?.roundResults?.find((roundResult:API.CvListItem)=>roundResult?.step === 1)
            
            if(hrData != null){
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
          render: (_, record,index) => {
            const pmData = record?.roundResults?.find((roundResult:API.CvListItem) => roundResult?.step === 2)
            if(pmData != null){
              return (
                <ul >
                <li >
                  <FormattedMessage
                    id="pages.cv.information.status"
                    defaultMessage="status"
                  />
                  : {pmData?.status}</li>
                <li >
                  <FormattedMessage
                    id="pages.cv.information.description"
                    defaultMessage="danh gia"
                  />
                  : {pmData?.description}
                </li>
                <li >
                  <FormattedMessage
                    id="pages.cv.information.date"
                    defaultMessage="thoi gian"
                  />
                  : {moment(pmData?.createdAt).format("DD/MM/YY ")}
                </li>
              </ul>
              )
            }
          },
        }
      ]
    },
    {
      title: 'INTERVIEW',
      width: 100,
      align: 'center',
      render:(_,record, index) =>{
        const interviewsData = record?.roundResults?.find((roundResult:API.CvListItem) => roundResult?.step === 3)
        if(interviewsData != null){
          return(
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
      render:(_,record: API.CvListItem) =>{    
        const offersData = record?.roundResults?.find((roundResult:API.CvListItem) => roundResult?.step === 4)
        if(offersData != null){
          return(
            <ul >
            <li >
              <FormattedMessage
                id="pages.cv.information.status"
                defaultMessage="status"
              />
              : {offersData?.status}</li>
            <li >
              <FormattedMessage
                id="pages.cv.information.description"
                defaultMessage="danh gia"
              />
              : {offersData?.description}
            </li>
            <li >
              <FormattedMessage
                id="pages.cv.information.date"
                defaultMessage="thoi gian"
              />
              : {moment(offersData?.createdAt).format("DD/MM/YY ")}
            </li>
          </ul>
          )
        }
      
      }
    },
  ];
  return (
    <>
      <h1 style={{ fontSize: "30px", fontWeight: "bold" }}>{roundResult?.name}</h1>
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
              <span>: {roundResult?.position} </span>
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
              <span>: {roundResult?.level}</span>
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
              <span>: {roundResult?.phone} </span>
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
              <span>: {roundResult?.email}</span>
            </div>
          </div>
        </div>
      </div>
      <Table columns={columns} size="small" bordered dataSource={listData} />
    </>
  )
};
export default CvInformation;