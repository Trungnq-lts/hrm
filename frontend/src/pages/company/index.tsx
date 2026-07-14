import access from '@/access';
import {
    addCompany,
    deleteCompany,
    getCompany,
    updateCompany,
    fetchTotalUser,
} from '@/services/lotus/company';
import { PAGE_SIZE } from '@/utils/consts';
import { PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { Button, message, Modal } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { FormattedMessage, useIntl, useModel } from 'umi';
import PagingTotal from '../users/components/PagingTotal';
import { configColumns } from './column';
import CreateUpdateCompany from './component/CreateUpdateCompany';
import type { ResponseError } from 'umi-request';

const CompanyPage: React.FC = () => {
    const { initialState } = useModel('@@initialState');
    const checkAccess = access(initialState);
    const actionRef = useRef<ActionType>();
    const intl = useIntl();
    const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
    const [currentRow, setCurrentRow] = useState<API.Company>();
    const [totalEmployee, setTotalEmployee] = useState<() => Promise<API.Company>>();

    useEffect(() => {
        setTotalEmployee(fetchTotalUser);
      }, []);
    
      const fetchTotalEmployee = () => {
        let rs: { id?: string, type?: string, numberUsers?:number }[] = [];
        const value = Promise.resolve(totalEmployee);
        value.then((data: any) => {
          if (data && data.length > 0) {
            for (const r of data) {
              rs.push({ id: r?.companyId || '', type: r?.type || '', numberUsers: r?.numberUsers || 0 });
            }
          }
        })
          .catch(err => console.log(err));
        return rs;
      };

    const handleAddCompany = async (values: API.Company) => {
        const hide = message.loading(
            intl.formatMessage({
                id: 'component.message.creating',
                defaultMessage: 'Đang tạo....',
            }),
        );

        try {
            await addCompany(values);
            hide();
            message.success(
                intl.formatMessage({
                    id: 'component.message.addedSuccessfully',
                    defaultMessage: 'Thêm mới thành công!'
                })
            );
            return true;
        } catch (error) {
            message.error(
                intl.formatMessage({
                    id: 'component.message.addedError',
                    defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!'
                })
            );
            return false;
        }
    };

    const handleUpdateCompany = async (values: API.Company, id: string) => {
        const hide = message.loading(
            intl.formatMessage({
                id: 'component.message.updateing',
                defaultMessage: 'Đang cập nhật....'
            })
        );
        try {
            await updateCompany(values, id);
            hide();
            message.success(
                intl.formatMessage({
                    id: 'component.message.updated',
                    defaultMessage: 'Cập nhật thành công!'
                })
            );
            return true;
        } catch (err) {
            message.error(
                intl.formatMessage({
                    id: 'component.message.updatedError',
                    defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!'
                }),
            );
            return false;
        }
    };
    const handleDelete = (e: API.Company) => {
        Modal.confirm({
            title: intl.formatMessage({
                id: 'pages.searchTable.confirmDeleted',
                defaultMessage: 'Bạn chắc chắn muốn xóa!'
            }),
            onOk() { destroyCompany(e.id || '') },
            onCancel() { },
        });
    };

    const destroyCompany = async (id: string) => {
        const hide = message.loading(
            intl.formatMessage({
                id: 'component.message.deleting',
                defaultMessage: 'Đang xóa ...'
            }),
        );
        try {
            await deleteCompany(id)
            hide();
            message.success(
                intl.formatMessage({
                    id: 'component.message.deleted',
                    defaultMessage: 'Đã xóa thành công!'
                })
            );
            if (actionRef.current) actionRef.current.reload();
            return true;
        } catch (e) {
            hide();
            const err = e as ResponseError<API.ResError>;
            const { data } = err;
            message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg, }));
            return false;
        }
    };
    const dataTotalEmployee = fetchTotalEmployee();
    const columns = configColumns({
        onDelete: handleDelete,
        onUpdate: (e: API.Company) => {
            handleCreateUpdateModalVisible(true);
            setCurrentRow(e);
        },
        checkAccess,
        fetchTotalEmployee: dataTotalEmployee,
    });
    return (
        <PageContainer>
            <ProTable<API.Company, API.CompanyParams>
                debounceTime={300}
                actionRef={actionRef}
                pagination={{
                    pageSize: PAGE_SIZE,
                    showTotal: (total, [rangeStart, rangeEnd]) => (
                        <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />
                    ),
                }}
                rowKey="id"
                form={{
                    syncToUrl: (values, type) => {
                        if (type === 'get') {
                            return { ...values, created_at: [values.startTime, values.endTime] };
                        }
                        return values;
                    },
                }}
                search={false}
                toolBarRender={() => [
                    <Button
                        type="primary"
                        key="primary"
                        onClick={() => {
                            handleCreateUpdateModalVisible(true);
                        }}
                        disabled={!checkAccess.createUpdateCustomer}>
                        <PlusOutlined /> <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
                    </Button>,
                ]}
                columns={columns}
                request={fetchTotalUser}
                options={{
                    density: false,
                    reload: false,
                }}
            />
            <CreateUpdateCompany
                modalVisible={createUpdateModalVisible}
                onSubmit={async (value, cb) => {
                    if (!currentRow || !currentRow?.id) {
                        const success = await handleAddCompany(value);
                        if (success) {
                            handleCreateUpdateModalVisible(false);
                            if (actionRef.current && actionRef.current.reloadAndRest) {
                                actionRef?.current?.reloadAndRest();
                            }
                            if (typeof cb === 'function') {
                                cb();
                            }
                        }
                        return;
                    }

                    const success = await handleUpdateCompany(value, currentRow?.id);
                    if (success) {
                        handleCreateUpdateModalVisible(false);
                        setCurrentRow(undefined);
                        if (actionRef.current) {
                            actionRef.current.reload();
                        }
                        if (typeof cb === 'function') {
                            cb();
                        }
                    }
                }}
                onCancel={() => {
                    handleCreateUpdateModalVisible(false);
                    setCurrentRow(undefined);
                }}
                values={currentRow}
            />
        </PageContainer>
    );
};
export default CompanyPage;
