import React from 'react';
import type { ProColumns } from '@ant-design/pro-table';
import { EditOutlined,} from '@ant-design/icons';
import { FormattedMessage, Link } from 'umi';
import moment from 'moment';
import { INTERVIEW_STATUS } from '@/consts/interview';
import { Tag } from 'antd';
import { ROUTES } from '@/consts/route';

export const configColumns = (pa: {
  onUpdate: (e: API.InterviewListItem) => void;
  checkAccess: ACCESS.Check;
  fetchTotalEmployee: any;
}): ProColumns<API.InterviewListItem>[] => {
  const cols: ProColumns<API.InterviewListItem>[] = [
    {
      hideInTable: true,
      title: (
        <FormattedMessage
          id="pages.interview.searchName"
          defaultMessage="Ứng Viên"
        />
      ),
    },
    {
        hideInTable: true,
        title: (
          <FormattedMessage
            id="pages.interview.searchExperience"
            defaultMessage="Số năm kinh nghiệm"
          />
        ),
      },
      {
        hideInTable: true,
        title: (
          <FormattedMessage
            id="pages.interview.searchTimer"
            defaultMessage="Thời gian"
          />
        ),
      },
      {
        hideInTable: true,
        title: (
          <FormattedMessage
            id="pages.interview.searchEmail"
            defaultMessage="Email"
          />
        ),
      },
    {
      title: (
        <FormattedMessage
          id="pages.interview.table.nameInterview"
          defaultMessage="Tên ứng viên"
        />
      ),
      
      dataIndex:"cvId",
      search: false,
      render: (_, value:API.InterviewListItem) => {
        return <Link to={`${ROUTES.RECRUITMENT_CVS}${value?.cv?.id}`}>{value?.cv?.name}</Link>
     },
    },
      {
        title: (
          <FormattedMessage
            id="pages.interview.table.jobInterview"
            defaultMessage="Mô tả công việc"
          />
        ),
        dataIndex: 'job_requests_id',
        valueType: 'text',
        search: false,
        render: (_, value:API.InterviewListItem) => {
          return value?.jobRequest?.name
       },
       
      },
      {
        title: (
          <FormattedMessage
            id="pages.interview.table.dateInterview"
            defaultMessage="Ngày phỏng vấn"
          />
        ),
        dataIndex: 'date',
        valueType: 'date',
        search: false,
        render: (_, value:API.InterviewListItem) => {
           return moment(value?.date).format('DD/MM/YYYY')
       },
      },
      {
        title: (
          <FormattedMessage
            id="pages.interview.table.timeInterview"
            defaultMessage="Thời gian phỏng vấn"
          />
        ),
        dataIndex: 'date',
        valueType: 'date',
        search: false,
        render: (_, value:API.InterviewListItem) => {
           return moment(value?.date).format('HH:mm')
       },
      },
      {
        title: (
          <FormattedMessage
            id="pages.interview.table.joinerInterview"
            defaultMessage="Người tham gia phỏng vấn"
          />
        ),
        dataIndex: 'interviewer',
        search: false,
        render: (_, value:API.InterviewListItem) => {
         return value?.interviewers?.map((v:any) => v.username).join(' ')
      },
      },
      {
        title: (
          <FormattedMessage
            id="pages.interview.form"
            defaultMessage="Hình thức phỏng vấn"
          />
        ),
        dataIndex: 'type',
        search: false,
        render: (_, value:API.InterviewListItem) => {
          return value?.type
      },
        
      },
      {
        title: (
          <FormattedMessage
            id="pages.interview.table.statusInterview"
            defaultMessage="Trạng thái"
          />
        ),
        dataIndex: 'status',
        search: false,
        render: (_, value:API.InterviewListItem) => {
          if (value.status === INTERVIEW_STATUS.CLOSED)
            return <Tag color={'error'} style={{ width: "100px", height: "25px", textAlign: "center", }}>{value.status}</Tag>
          if (value.status === INTERVIEW_STATUS.INTERVIEWED)
            return <Tag color={'success'} style={{ width: "100px", height: "25px", textAlign: "center", }}>{value.status}</Tag>
          if (value.status === INTERVIEW_STATUS.WAITING)
            return <Tag color={'processing'} style={{ width: "100px", height: "25px", textAlign: "center", }}>{value.status}</Tag>
          return;
      },
      },
      {
        title: (
          <FormattedMessage
            id="pages.interview.table.emailInterview"
            defaultMessage="Email"
          />
          
        ),
        dataIndex: 'email',
        search: false,
        render: (_, value:API.InterviewListItem) => {
          return value?.cv?.email;
      },
      },
    {
      title: (
        <FormattedMessage
          id="pages.job.table.action"
          defaultMessage="Hành động"
        />
      ),
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record: API.InterviewListItem) => [
        <React.Fragment key="update">
          {pa.checkAccess.holidaySetting && (
            <>
              <div title={'Edit'}>
                <EditOutlined
                  style={{ color: '#52c41a', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
                  }}
                />
              </div>
            </>
          )}
        </React.Fragment>,
      ],
    },
  ];

  return cols;
};
