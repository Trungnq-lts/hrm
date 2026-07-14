
import { DATE_FORMAT } from '@/consts/report';
import { VerticalAlignBottomOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import moment from 'moment';
import { useMemo } from 'react';
import { CSVLink } from "react-csv";
interface ExportProjectBtnProps {
  listDataTimeKeeping?: API.TimeKeepingErrorListItem[],
  text: string,
  date: string,
}
const headers = [
  {
    label: "Id",
    key: "userId"
  },
  {
    label: "Fullname",
    key: "username"
  },
  {
    label: "Timer",
    key: "time"
  },
  {
    label: "Error Type",
    key: "type"
  },
  {
    label: "Reason",
    key: "reason"
  },
  {
    label: "Trạng thái",
    key: "leaderConfirm"
  },
  {
    label: "Ghi chú",
    key: "description"
  },
];
const ExportToExcel = ({ listDataTimeKeeping, text, date }: ExportProjectBtnProps) => {
  const fileName = useMemo(() => {
    return `List_TimeKeepings_${moment(date).format(DATE_FORMAT)}`
  }, [])

  return <CSVLink filename={fileName} title={fileName} headers={headers} data={listDataTimeKeeping || []} >
    <Button
      icon={<VerticalAlignBottomOutlined />}
      type="primary"
    >
      {text}
    </Button>
  </CSVLink>
};

export default ExportToExcel;
