import { DATE_FORMAT } from '@/consts/report';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { Switch } from 'antd';
import { ColumnsType } from 'antd/lib/table';
import moment from 'moment';
import { FormattedMessage } from 'umi';
interface ColumnProps {
    handleActive: (contractHistory: API.ContractHistory, checked: boolean) => void;
    handleUpdate: (record: API.ContractHistory) => void;
    handleDelete: (record: API.ContractHistory) => void
}
export const configColumns = ({ handleActive, handleUpdate,handleDelete }: ColumnProps) => {
    const cols: ColumnsType<API.ContractHistory> = [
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
            title: <FormattedMessage id="pages.searchTable.updateForm.user.contract" defaultMessage="Loại hợp đồng" />,
            render: (_, record) => record?.contract?.name || '-',
        },
        {
            title: <FormattedMessage id="pages.contractHistory.table.statusContract" defaultMessage="Trạng thái hợp đồng" />,
            dataIndex: 'status',
        },
        {
            title: <FormattedMessage id="pages.contractHistory.table.statusActive" defaultMessage="Trạng thái kích hoạt" />,
            render: (_, record) => {
                const isActive = !record.endAt || new Date().getTime() <= new Date(record.endAt || '').getTime();
                return <Switch
                    style={{ marginBottom: '0.5em' }}
                    title={isActive && record?.isActive ? 'Active' : 'Deactivated'}
                    checked={isActive && record?.isActive}
                    onChange={(checked: boolean) => {
                        handleActive(record, checked);
                    }}
                    disabled={!isActive}
                />
            }
        },
        {
            title: <FormattedMessage id="pages.contractHistory.table.department" defaultMessage="Phòng ban" />,
            render: (_, record) => record?.department?.name || '-',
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
