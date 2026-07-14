import { DATE_FORMAT_TIME_OT, DATE_TIME_FORMAT, DEFAULT_HOUR } from '@/consts/report';
import { requestStatus } from '@/consts/request';
import { DownloadOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import moment from 'moment';
import { useMemo } from 'react';
import { CSVLink } from 'react-csv';
type BtnExportProps = {
  data: API.RequestListItem[];
};
const headers = [
  {
    label: "Tài khoản",
    key: "username",
  },
  {
    label: "Dự án",
    key: "project"
  },
  {
    label: "Quản lý dự án",
    key: "pm"
  },
  {
    label: "Trạng thái",
    key: "status"
  },
  {
    label: "Kiểu yêu cầu",
    key: "typeRequest"
  },
  {
    label: "Thời gian bắt đầu",
    key: "startAt"
  },
  {
    label: "Thời gian kết thúc",
    key: "endAt"
  },
  {
    label: "Số tiếng",
    key: "hours"
  },
  {
    label: "Số công",
    key: "days"
  },
  {
    label: "Thời gian gửi yêu cầu",
    key: "createdAt"
  },
  {
    label: "Thời gian được confirm",
    key: "updatedAt"
  },
];

const BtnExport = ({ data }: BtnExportProps) => {

  const dataTranform = useMemo(() => {
    return data.map((value: API.RequestListItem) => {
      return {
        username: value.user?.username,
        project: value.project?.code,
        pm: value.conformer?.username,
        status: value.status,
        typeRequest: value.reason?.title,
        startAt: value.startAt ? moment(value.startAt as string).format(DATE_FORMAT_TIME_OT) : '',
        endAt: value.endAt ? moment(value.endAt as string).format(DATE_FORMAT_TIME_OT) : '',
        hours: value.hours || 0,
        days: value.days || 0,
        createdAt:value?.createdAt ? moment(value?.createdAt).add(DEFAULT_HOUR,'hour').format(DATE_TIME_FORMAT) : '',
        updatedAt:(value?.updatedAt && value?.status && [requestStatus.APPROVED,requestStatus.REJECTED].includes(value?.status) ) ? moment(value?.updatedAt).add(DEFAULT_HOUR,'hour').format(DATE_TIME_FORMAT) : '',
      }
    })
  }, [data])

  return (
    <CSVLink title='Overtime' filename='Request_OT' headers={headers} data={dataTranform || []}>
      <Button type='primary'>
        <DownloadOutlined /> Export
      </Button>
    </CSVLink>
  )
};
export default BtnExport;
