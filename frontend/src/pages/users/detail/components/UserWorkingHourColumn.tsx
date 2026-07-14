import { DATE_FORMAT } from '@/consts/report';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { ColumnsType } from 'antd/lib/table';
import moment from 'moment';
import { FormattedMessage } from 'umi';
interface ColumnProps {
  handleUpdate: (record: API.UserWorkingHourItem) => void;
  handleDelete: (record: API.UserWorkingHourItem) => void
}
export const configWorkingHourColumns = ({ handleUpdate, handleDelete }: ColumnProps) => {
  const cols: ColumnsType<API.UserWorkingHourItem> = [
    {
      title: <FormattedMessage id={'pages.common.table.no'} defaultMessage="STT" />,
      render: (_, __, index) => index + 1
    },
    {
      title: <FormattedMessage id='pages.searchTable.updateForm.user.startDate' defaultMessage='Ngày bắt đầu' />,
      dataIndex: 'startAt',
      render: (text) => text ? moment(text).format(DATE_FORMAT) : '-'
    },
    {
      title: <FormattedMessage id='pages.searchTable.updateForm.user.endDate' defaultMessage='Ngày kết thúc' />,
      dataIndex: 'endAt',
      render: (text) => text ? moment(text).format(DATE_FORMAT) : '-'
    },
    {
      title: <FormattedMessage id="pages.searchTable.updateForm.user.startWorkingHours" defaultMessage="Giờ bắt đầu" />,
      dataIndex:'startWorkingHour',
    },
    {
      title: <FormattedMessage id="pages.searchTable.updateForm.user.endWorkingHours" defaultMessage="Giờ kết thúc" />,
      dataIndex: 'endWorkingHour',
    },
    {
      title: <FormattedMessage id="pages.searchTable.updateForm.customer.actionLabel" />,
      render: (_, record) => {
        return (
          <div style={{ display: 'flex' }}>
            <div title={'Edit'}>
              <EditOutlined
                style={{ color: '#52c41a', fontSize: '25px' }}
                onClick={() => {
                  handleUpdate(record)
                }}
              />
            </div>
            <div title={'Delete'} style={{ marginLeft: 10 }}>
              <DeleteOutlined
                style={{ color: '#f5222d', fontSize: '25px' }}
                onClick={() => {
                  handleDelete(record)
                }}
              />
            </div>
          </div>
        )
      }
    },
  ];

  return cols;
};
