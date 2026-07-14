import { DATE_FORMAT } from '@/consts/report';
import { DownloadOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import moment from 'moment';
import { memo, useMemo } from 'react';
import { CSVLink } from "react-csv";
import { FormattedMessage } from 'umi';
interface ExportTicketBtnProps {
  tickets?: API.TicketListItem[],
  disabled: boolean
}
const headers = [
  {
    label: "Username",
    key: "user.username"
  },
  {
    label: "Code",
    key: "code"
  },
  {
    label: "License Plates",
    key: "licensePlates"
  },
  {
    label: "Vehicle",
    key: "vehicle"
  },
  {
    label: "Model",
    key: "model"
  },
  {
    label: "Color",
    key: "color"
  },
  {
    label: "Description",
    key: "description"
  },

];
const ExportTicketBtn = ({ tickets, disabled }: ExportTicketBtnProps) => {

  const fileName = useMemo(() => {
    return `List_Ticket_${moment().format(DATE_FORMAT)}`
  }, [])

  return (

    <CSVLink filename={fileName} title={fileName} headers={headers} data={tickets || []}>
      <Button
        type="primary"
        key="primary"
        disabled={disabled}
      >
        <DownloadOutlined />{' '}
        <FormattedMessage id="pages.ticket.management.export" defaultMessage="Tải xuống" />
      </Button>
    </CSVLink>)
};

export default memo(ExportTicketBtn);