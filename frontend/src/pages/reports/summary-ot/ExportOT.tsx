import { Button } from 'antd';
import { useMemo } from 'react';
import { CSVLink } from 'react-csv';
interface ExportOtProps {
  dataOts: any[],
}

const headers = [
  {
    label: "Họ và tên",
    key: "fullname",
  },
  {
    label: "Phòng ban",
    key: "department",
  },
  {
    label: "Dự án",
    key: "project"
  },
  {
    label: "Tổng thời gian OT",
    key: "totalTime"
  },
  {
    label: "Tổng số công OT",
    key: "totalOT"
  },
];

const ExportsOt = ({ dataOts }: ExportOtProps) => {
  const data = useMemo(() => {
    return dataOts?.map((dataOt) => {
      return {
        fullname: dataOt?.user?.username,
        department: dataOt?.user?.department?.code,
        project: dataOt?.projects?.map((p: any) => {return p?.code}),
        totalTime: dataOt?.totalTime,
        totalOT: dataOt?.totalOT,
      }
    })
  }, [dataOts])
  return (
    <CSVLink title={'Reports_OT'} filename={'Reports_OT'} headers={headers} data={data}>
      <Button type='primary'>
        Export
      </Button>
    </CSVLink>

  )
}

export default ExportsOt 