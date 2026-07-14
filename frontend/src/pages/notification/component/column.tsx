
import { EditOutlined } from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-table';
import { Col } from 'antd';
import { FormattedMessage, useIntl } from 'umi';
export const configColumns = (
    setIsVisibleCreateUpdateForm: React.Dispatch<React.SetStateAction<boolean>>,
    setSelectedNotification: React.Dispatch<React.SetStateAction<API.Notifications | undefined>>
): ProColumns<API.Notifications>[] => {
    const intl = useIntl()
    const cols: ProColumns<API.Notifications>[] = [
        {
            title: <FormattedMessage id="pages.department.table.no" defaultMessage='STT' />,
            search: false,
            render: (_, __, index) => index + 1
        },
        {
            title: <FormattedMessage id="pages.notification.table.subject" defaultMessage='Chủ đề' />,
            dataIndex: 'subject',
        },
        {
            title: <FormattedMessage id="pages.notification.table.message" defaultMessage='Nội dung' />,
            search: false,
            dataIndex: 'message'
        },
        {
            title: <FormattedMessage id="pages.notification.table.type" defaultMessage='Loại' />,
            dataIndex: 'type',
            search: false,
            render:(text)=><FormattedMessage id={'pages.notification.form.' + text} defaultMessage={''} />
        },
        // {
        //     title: <FormattedMessage id="pages.notification.table.link" defaultMessage='Đường dẫn tới tin tức' />,
        //     search: false,
        //     dataIndex: 'linkToNews',
        // },
        {
            title: <FormattedMessage id="pages.notification.table.status" defaultMessage='Trạng thái' />,
            dataIndex: 'status',
            search: false,
            render: (text) => intl.formatMessage({ id: 'pages.notification.table.status.' + text })
        },
        {
            title: <FormattedMessage id="pages.job.table.action" defaultMessage='Hành Động' />,
            search: false,
            render: (_, record) =>  <Col title={'Edit'}>
                    <EditOutlined
                        style={{ color: '#52c41a', fontSize: '25px' }}
                        onClick={() => {
                            setIsVisibleCreateUpdateForm(true);
                            setSelectedNotification({ ...record })
                        }}
                    />
                </Col>
         
        }

    ]
    return cols;
}