
import { DATE_FORMAT } from '@/consts/report';
import { DownloadOutlined } from '@ant-design/icons';
import Button from 'antd/lib/button';
import moment from 'moment';
import { memo, useMemo } from 'react';
import { CSVLink } from "react-csv";
import { useIntl } from 'umi';
interface ExportLeaveBtnProps {
    data: any
}
const headers = [
    {
        label: "Tên đăng nhập",
        key: "username"
    },
    {
        label: "Họ và tên",
        key: "user.fullname"
    },
    {
        label: "Phòng ban",
        key: "user.department.code"
    },
    {
        label: "Số ngày nghỉ có lương",
        key: "totalOffDay"
    },
    {
        label: "Số ngày đã nghỉ",
        key: "totalAnnualLeaveDay"
    },
    {
        label: "Số ngày nghỉ có lương còn lại",
        key: "remainOffDays"
    },
];
const ExportLeaveRequestBtn = ({ data }: ExportLeaveBtnProps) => {
    const inlt = useIntl();
    const fileName = useMemo(() => {
        return `List_Leave_Request_${moment().format(DATE_FORMAT)}`
    }, [])
    return <CSVLink filename={fileName} title={fileName} headers={headers} data={data || []}>
        <Button type='primary' icon={<DownloadOutlined />} >{inlt.formatMessage({ id: 'pages.project.management.export' })}</Button>
    </CSVLink>
};

export default memo(ExportLeaveRequestBtn);
