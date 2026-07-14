import { deleteNews, getListNews } from "@/services/lotus/news"
import { PageContainer } from "@ant-design/pro-layout"
import ProTable, { ActionType } from "@ant-design/pro-table"
import { message, Modal } from "antd"
import Button from "antd/lib/button"
import { useEffect, useMemo, useRef, useState } from "react"
import { FormattedMessage, useIntl } from "umi"
import PagingTotal from "../users/components/PagingTotal"
import CreateUpdateModalForm from "./component/CreateUpdateForm"
import { configColumns } from "./component/newsColumn"
import { PAGE_SIZE_FOR_NEW } from "@/utils/consts"
import FilterBar from "./component/FilterBar"


const NewsPage = () => {
    const [isVisibleCreateUpdateForm, setIsVisibleCreateUpdateForm] = useState(false);
    const [selectedNews, setSelectedNews] = useState<API.News>();
    const actionRef = useRef<ActionType>();
    const intl = useIntl()
    const [isReadOnly, setIsReadOnly] = useState(false);

    const handleDeleteNews = (id: string) => {
        const deleting = () => {
            deleteNews(id).then(() => {
                message.success(
                    intl.formatMessage({
                        id: 'component.message.deleted',
                        defaultMessage: 'Xóa thành công!'
                    })
                );
                actionRef.current?.reload();
                setValueFilter({ ...valueFilter });
            }).catch((error) => {
                message.success(
                    intl.formatMessage({
                        id: 'component.message.deletedError',
                        defaultMessage: 'Xóa thất bại, xin vui lòng thử lại!'
                    }), error.message
                );
            })
        }
        Modal.confirm({
            title: intl.formatMessage({
                id: 'pages.news.form.warning',
                defaultMessage: 'Cảnh báo !!!'
            }),
            content:
                <div>
                    <p><i>{intl.formatMessage({ id: 'pages.news.form.warningDeleteNews', defaultMessage: 'Sau khi xóa dữ liệu khôn thể khôi phục lại' })}</i> </p>
                    <p>{intl.formatMessage({ id: 'pages.news.form.confirmDelete', defaultMessage: 'Bạn có muốn tiếp tục xóa?' })}</p>
                </div>,
            onOk: deleting,
        })

    }
    const columns = useMemo(() => {
        return configColumns(setIsVisibleCreateUpdateForm, setSelectedNews, handleDeleteNews, setIsReadOnly)
    }, [])

    const initValueFilter = useMemo(() => {
        return {
            current: 1,
            pageSize: PAGE_SIZE_FOR_NEW,
        };
    }, []);

    const [valueFilter, setValueFilter] = useState<API.GetNewsParams>(initValueFilter);

    const handleChangeValueFilter = (value: API.GetNewsParams) => {
        setValueFilter({ ...valueFilter, ...value });
    };

    const [dataTable, setDataTable] = useState<API.News[]>();
    useEffect(() => {
        getListNews(valueFilter, { current: 1, pageSize: PAGE_SIZE_FOR_NEW, })
            .then((data) => {
                setDataTable(data?.data || []);
            })
    }, [valueFilter]);

    return (
        <PageContainer>
            <FilterBar
                handleChangeFilter={handleChangeValueFilter}
            />
            <ProTable
                columns={columns}
                request={getListNews}
                actionRef={actionRef}
                pagination={{
                    pageSize: 5,
                    showTotal: (total, [rangeStart, rangeEnd]) => (
                        <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />
                    ),
                    showSizeChanger: true,
                    pageSizeOptions: [5, 10, 20, 50]
                }}
                search={false}
                toolBarRender={() => [
                    <Button type="primary"
                        onClick={() => {
                            setSelectedNews(undefined);
                            setIsVisibleCreateUpdateForm(true)
                            setIsReadOnly(false)
                        }}>
                        {<FormattedMessage id={"pages.searchTable.new"} defaultMessage='Thêm mới' />}
                    </Button>
                ]}
                rowKey={'id'}
                options={{
                    density: false,
                    reload: false,
                }}
                dataSource={dataTable}
            />
            <CreateUpdateModalForm isReadOnly={isReadOnly}
                handleCreateUpdateSuccess={() => {
                    actionRef.current?.reload()
                    setValueFilter({...valueFilter});
                }}
                news={selectedNews} 
                isVisible={isVisibleCreateUpdateForm}
                setIsVisible={setIsVisibleCreateUpdateForm} />
        </PageContainer>
    )
}
export default NewsPage