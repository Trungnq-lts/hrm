
import { DATE_FORMAT } from '@/consts/report';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-table';
import { Col, Row, DatePicker } from 'antd';
import moment from 'moment';
import { FormattedMessage, useIntl } from 'umi';
import NewsItem from './NewsItem';
const { RangePicker } = DatePicker;
export const configColumns = (
    setIsVisibleCreateUpdateForm: React.Dispatch<React.SetStateAction<boolean>>,
    setSelectedNews: React.Dispatch<React.SetStateAction<API.News | undefined>>,
    handleDeleteNews: (id: string) => void,
    setIsReadOnly: React.Dispatch<React.SetStateAction<boolean>>
): ProColumns<API.News>[] => {
    const intl = useIntl()
    const cols: ProColumns<API.News>[] = [
        {
            title: (
                <FormattedMessage
                    id="pages.news.form.title"
                    defaultMessage='Tiêu đề'
                />
            ),
            dataIndex: 'title',
            hideInTable: true
        },
        {
            title: (
                <FormattedMessage
                    id="pages.news.table.period"
                    defaultMessage='Khoảng thời gian'
                />
            ),
            renderFormItem: () => <RangePicker style={{ maxWidth: 250 }}
                placeholder={[
                    intl.formatMessage({ id: 'pages.request.createForm.selectRequestTypeLabel' }),
                    intl.formatMessage({ id: 'pages.request.createForm.selectRequestTypeLabel' })
                ]}
            />,
            dataIndex: 'period',
            hideInTable: true,
        },
        {
            width: '60%',
            title: (
                <FormattedMessage
                    id="pages.news.table.posts"
                    defaultMessage='Bài viết'
                />
            ),
            search: false,
            render: (_, record) => <a style={{ color: '#000000' }} onClick={() => {
                setIsReadOnly(true)
                setIsVisibleCreateUpdateForm(true)
                setSelectedNews({...record})
            }}><NewsItem news={record} /></a>
        },
        {
            title: (
                <FormattedMessage
                    id="pages.news.table.status"
                    defaultMessage='Trạng thái'
                />
            ),
            search: false,
            dataIndex: 'status'
        },
        {
            title: (
                <FormattedMessage
                    id="pages.news.table.displayStartDate"
                    defaultMessage='Ngày bắt đầu hiển thị'
                />
            ),
            search: false,
            dataIndex: 'displayStartDate',
            render: (text) => moment(text || '').format(DATE_FORMAT)
        },
        {
            title: (
                <FormattedMessage
                    id="pages.news.table.displayEndDate"
                    defaultMessage='Ngày kết thúc hiển thị'
                />
            ),
            search: false,
            dataIndex: 'displayEndDate',
            render: (text) => moment(text || '').format(DATE_FORMAT)
        },
        {
            title: (
                <FormattedMessage
                    id="pages.job.table.action"
                    defaultMessage='Hành Động'
                />
            ),
            hideInSearch: true,
            render: (_, record) => <Row gutter={{ md: 10 }}>
                <Col title={'Edit'}>
                    <EditOutlined
                        style={{ color: '#52c41a', fontSize: '25px' }}
                        onClick={() => {
                            setIsVisibleCreateUpdateForm(true);
                            setIsReadOnly(false);
                            setSelectedNews({ ...record })
                        }}
                    />
                </Col>
                <Col title={'Delete'}>
                    <DeleteOutlined
                        style={{ color: '#f5222d', fontSize: '25px' }}
                        onClick={() => {
                            handleDeleteNews(record?.id || '')
                        }}
                    />
                </Col>
            </Row>
        }
    ]
    return cols;
}