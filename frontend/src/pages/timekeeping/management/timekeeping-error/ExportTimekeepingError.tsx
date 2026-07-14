import { DATE_TIME_FORMAT, DEFAULT_HOUR } from '@/consts/report';
import { TimekeepingErrorReasonLabel, TimekeepingErrorStatus, TimekeepingErrorTimeType, TimekeepingErrorTypeSelect } from '@/consts/timekeeping-error';
import { DownloadOutlined } from '@ant-design/icons';
import moment from 'moment';
import { useMemo } from 'react';
import { CSVLink } from 'react-csv';
import { useIntl } from 'umi';
type BtnExportProps = {
  data: API.TimeKeepingErrorListItem[];
};
let errorTimeType = new Map();
for (const value of TimekeepingErrorTimeType) {
  errorTimeType.set(`${value?.errorType}`, value?.timeType)
}
let errorTimeKeepingTypeSelect = new Map();
for (const item of TimekeepingErrorTypeSelect) {
  errorTimeKeepingTypeSelect.set(`${item?.value}`, { text: item?.text, status: item?.status })
}
let errorTimeKeepingReasonSelect = new Map();
for (const item of TimekeepingErrorReasonLabel) {
  errorTimeKeepingReasonSelect.set(`${item?.value}`, { text: item?.label, status: item?.value })
}

const headers = [
  {
    label: "Tên đăng nhập",
    key: "username",
  },
  {
    label: "Loại lỗi",
    key: "type"
  },
  {
    label: "Thời gian",
    key: "time"
  },
  {
    label: "Người quản lý",
    key: "manager"
  },
  {
    label: "Phòng ban",
    key: "department"
  },
  {
    label: "Lý do",
    key: "reason"
  },
  {
    label: "Nội dung giải trình",
    key: "content"
  },
  {
    label: "Trạng thái",
    key: "leaderConfirm"
  },
  {
    label: "Thời gian gửi yêu cầu",
    key: "requestTime"
  },
  {
    label: "Thời gian được confirm",
    key: "updatedAt"
  },
];

const BtnExportTimekeeping = ({ data }: BtnExportProps) => {

  const intl = useIntl();
  const getStatusText = (status: string) => {
    return intl.formatMessage({ id: `pages.searchTable.timekeeping.status.${status}`, defaultMessage: status })
  }

  const dataTranform = useMemo(() => {
    return data.map((value: API.TimeKeepingErrorListItem) => {
      return {
        username: value?.username ?? '',
        type: value?.type ? errorTimeKeepingTypeSelect.get(value?.type)?.text : '',
        time: value?.time ? moment(value?.time).format(errorTimeType.get(value?.type)) : '',
        manager: value?.user ? value?.user?.manager : '-',
        department: value?.user?.department ? value?.user?.department?.code : '',
        reason: value.reason ? errorTimeKeepingReasonSelect.get(value?.reason)?.text : '',
        content: value?.content ?? '',
        leaderConfirm: value?.leaderConfirm ? getStatusText(value?.leaderConfirm) : '',
        requestTime: value?.requestTime ? moment(value?.requestTime).format(DATE_TIME_FORMAT) : '',
        updatedAt: (value?.updatedAt && value?.leaderConfirm && [TimekeepingErrorStatus.CONFIRM.toString(),TimekeepingErrorStatus.REJECTED.toString()].includes(value?.leaderConfirm)) ? moment(value?.updatedAt).add(DEFAULT_HOUR, 'hour').format(DATE_TIME_FORMAT) : '',
      }
    })
  }, [data])

  return (
    <CSVLink title='Timekeeping' filename='List_Timekeeping' headers={headers} data={dataTranform || []}>
      <DownloadOutlined style={{ fontSize: 22, color: '#222222' }} />
    </CSVLink>
  )
};
export default BtnExportTimekeeping;
