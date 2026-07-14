
import { DATE_FORMAT, DATE_TIME_FORMAT } from '@/consts/report';
import { DownloadOutlined } from '@ant-design/icons';
import moment from 'moment';
import { memo, useMemo } from 'react';
import { CSVLink } from "react-csv";
interface ExportProjectBtnProps {
  listDataTimeKeeping?: API.TimeKeepingListItem[],
}
const headers = [
  {
    label: "Account",
    key: "username"
  },
  {
    label: "Công ty",
    key: "company"
  },
  {
    label: "Phòng ban",
    key: "department"
  },
  {
    label: "Check in",
    key: "inAt"
  },
  {
    label: "Check out",
    key: "outAt"
  },
];



const BtnExport = ({ listDataTimeKeeping }: ExportProjectBtnProps) => {
  const fileName = useMemo(() => {
    return `List_Timekeeping_${moment().format(DATE_FORMAT)}`
  }, [])

  const data = useMemo(() => {
    const INIT_VALUE = '';
    return listDataTimeKeeping?.map(timekeeping => (
      {
        ...timekeeping,
        inAt: timekeeping?.inAt ? moment(timekeeping?.inAt).format(DATE_TIME_FORMAT) : INIT_VALUE,
        outAt: timekeeping?.outAt ? moment(timekeeping?.outAt).format(DATE_TIME_FORMAT) : INIT_VALUE,
      }
    ))
  }, [listDataTimeKeeping])

  return <CSVLink filename={fileName} title={fileName} headers={headers} data={data || []}><DownloadOutlined style={{ fontSize: 22, color: '#222222' }} /></CSVLink>
};

export default memo(BtnExport);
