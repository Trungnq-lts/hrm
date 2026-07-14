import { getNotifications } from "@/services/lotus/notifications"
import { PageContainer } from "@ant-design/pro-layout"
import ProTable, { ActionType } from "@ant-design/pro-table"
import { Button } from "antd"
import { useEffect, useMemo, useRef, useState } from "react"
import { FormattedMessage } from "umi"
import PagingTotal from "../users/components/PagingTotal"
import { configColumns } from "./component/column"
import CreateUpdateForm from "./component/CreateUpdateForm"
import { PAGE_SIZE } from "@/utils/consts"
import FilterBar from "./component/FilterBar"

const NotificationPage = () => {
    const [createUpdateModalVisible, setCreateUpdateModalVisible] = useState(false);
    const [selectedNotification, setSelectedNotification] = useState<API.Notifications>();
    const actionRef = useRef<ActionType>();
    const columns = configColumns(
        setCreateUpdateModalVisible,
        setSelectedNotification
    )

    const handleCreateUpdateSuccess = () => {
        setValueFilter({...valueFilter});
    }

    const initValueFilter = useMemo(() => {
        return {
            current: 1,
            pageSize: PAGE_SIZE,
        };
    }, []);

    const [valueFilter, setValueFilter] = useState<API.NotificationsQueryParams>(initValueFilter);

    const handleChangeValueFilter = (value: API.NotificationsQueryParams) => {
        setValueFilter({ ...valueFilter, ...value });
    };

    const [dataTable, setDataTable] = useState<API.Notifications[]>();
    useEffect(() => {
        getNotifications(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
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
                request={getNotifications}
                actionRef={actionRef}
                pagination={{
                    pageSize: 10,
                    showTotal: (total, [rangeStart, rangeEnd]) => (
                        <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />
                    ),
                    showSizeChanger: true,
                    pageSizeOptions: [5, 10, 20, 50]
                }}
                toolBarRender={() => [
                    <Button type="primary"
                        onClick={() => {
                            setSelectedNotification(undefined);
                            setCreateUpdateModalVisible(true)
                        }}>
                        {<FormattedMessage id={"pages.searchTable.new"} defaultMessage='Thêm mới' />}
                    </Button>
                ]}
                rowKey={'id'}
                search={false}
                options={{
                    density: false,
                    reload: false,
                }}
                dataSource={dataTable}
            />
            <CreateUpdateForm
                isVisible={createUpdateModalVisible}
                handleCreateUpdateSuccess={handleCreateUpdateSuccess}
                setIsVisible={setCreateUpdateModalVisible}
                notification={selectedNotification}
            />
        </PageContainer>
    )
}

export default NotificationPage