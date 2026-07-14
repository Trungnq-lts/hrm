import { memo } from 'react';
import { CSVLink } from "react-csv";
import stylesIndex from '../index.styles.less';

const headers_template = [
  {
    label: "Project Name",
    key: "title"
  },
  {
    label: "Project Code",
    key: "code"
  },
  {
    label: "Start Date",
    key: "start"
  },
  {
    label: "End Date",
    key: "end"
  },
  {
    label: "Status",
    key: "status"
  },
  {
    label: "customer",
    key: "customer"
  },
  {
    label: "Entity",
    key: "entity"
  },
  {
    label: "Department",
    key: "department"
  },
  {
    label: "Size In MM",
    key: "sizemm"
  },
];
const data_template = [
  {
    title: "Tên của project",
    code: "Code của project",
    start: "Ngày bắt đầu, ví dụ 20/01/2023",
    end: "Ngày kết thúc, ví dụ 20/01/2024",
    status: `Trạng thái
      (Signed -> Đã kí kết 
      Not Started ->  Chưa bắt đầu
      In Progress -> Đang tiến hành
      Closed -> Đã đóng
      Cancelled -> Đã hủy)`,
    customer: "Khách hàng",
    entity: "Công ty",
    department: "Phòng ban",
    sizemm: "Số lượng manmonth",
  },
  {
    title: "Lotus Human Resource Management",
    code: "LTS_HRM",
    start: "20/01/2023",
    end: "15/05/2024",
    status: `In Progress`,
    customer: "FPT Software",
    entity: "LTS",
    department: "DEV",
    sizemm: "16",
  },

]

const DownloadListProjectBtn = () => {
  const fileName = `List_project_template`
  
 return <CSVLink filename={fileName} title={fileName} headers={headers_template} data={data_template}>
      <button className={stylesIndex.downloadTemplate}>
        Download excel template
      </button>
  </CSVLink>

};

export default memo(DownloadListProjectBtn);