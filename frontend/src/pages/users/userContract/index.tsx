import access from '@/access';
import { addChangeContract, deleteTypeEmployee, getContractHistory, updateTypeEmployee } from '@/services/lotus/contract-history';
import {
    listContractSelect,
} from '@/services/lotus/contracts';
import { getUserById } from '@/services/lotus/user';
import { PAGE_SIZE } from '@/utils/consts';
import { PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { Button, message, Modal } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { FormattedMessage, useIntl, useModel, useParams } from 'umi';
import PagingTotal from '../components/PagingTotal';
import { configColumns } from './column';
import CreateUpdateContractHistory from './components/CreateUpdateContractHistory';

export type Params = {
    id: string;
};
const ContractPage: React.FC = () => {
    const { initialState } = useModel('@@initialState');
    const checkAccess = access(initialState);
    const actionRef = useRef<ActionType>();
    const intl = useIntl();
    const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
    const [currentRow, setCurrentRow] = useState<API.ContractHistory>();
    const id = useParams<Params>().id;
    const [user, setUser] = useState<API.UserListItem>();
    const [contractHistory, setContractHistory] = useState<any>([]);
    const [contract, setContract] = useState<() => Promise<API.ContractList>>();
    const [changeData,setChangeData] = useState<boolean>(false);


    useEffect(() => {
    }, []);

    useEffect(() => {
        getUserById(id).then(data => {
            setUser(data);
        })
    }, [id]);
    useEffect(() => {
        if (user?.username) {
            getContractHistory(user?.username).then((data: any) => {
                setContractHistory(data);
            })
            setContract(listContractSelect);
        }
    }, [user,changeData]);

    const handleAddContract = async (values: API.ContractHistory) => {
        const hide = message.loading(
            intl.formatMessage({
                id: 'component.message.creating',
                defaultMessage: 'Đang tạo....',
            }),
        );
        return await addChangeContract(values)
            .then(() => {
                hide();
                message.success(
                    intl.formatMessage({
                        id: 'component.message.addedSuccessfully',
                        defaultMessage: 'Thêm mới thành công!',
                    }),
                );
                return true;
            })
            .catch(e => {
                message.error(
                    intl.formatMessage({
                        id: 'component.message.addedError',
                        defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!',
                    }),
                );
                return false;
            });
    };

    const handleUpdateContract = async (values: API.ContractHistory, id: string) => {
        const hide = message.loading(
            intl.formatMessage({
                id: 'component.message.updateing',
                defaultMessage: 'Đang cập nhật....',
            })
        );
        return await updateTypeEmployee(id,values)
            .then(() => {
                hide();
                message.success(
                    intl.formatMessage({
                        id: 'component.message.updated',
                        defaultMessage: 'Cập nhật thành công!'
                    })
                );
                return true;
            })
            .catch(e => {
                message.error(
                    intl.formatMessage({
                        id: 'component.message.updatedError',
                        defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!'
                    })
                );
            });
    };
    const handleDelete = (e: API.ContractHistory) => {
        Modal.confirm({
            title: intl.formatMessage({
                id: 'pages.searchTable.confirmDeleted',
                defaultMessage: 'Bạn chắc chắn muốn xóa!'
            }),
            onOk() {
                deleteContractAPI(e.id || '');
            },
            onCancel() { },
        });
    };

    const deleteContractAPI = async (id: string) => {
        const hide = message.loading(
            intl.formatMessage({
                id: 'component.message.deleting',
                defaultMessage: 'Đang xóa ...'
            })
        );
        await deleteTypeEmployee(id)
            .then(() => {
               
                hide();
                message.success(
                    intl.formatMessage({
                        id: 'component.message.deleted',
                        defaultMessage: 'Đã xóa thành công!',
                    }),
                );
            })
            .catch(e => {
                hide();
                message.error(
                    intl.formatMessage({
                        id: 'component.message.deletedError',
                        defaultMessage: 'Xóa lỗi!',
                    })
                );
            });
            setChangeData(!changeData)
        if (actionRef?.current) actionRef?.current.reload();
    };
    const columns = configColumns({
        onDelete: handleDelete,
        onUpdate: (e: API.ContractHistory) => {
            handleCreateUpdateModalVisible(true);
            setCurrentRow(e);
        },
        checkAccess
    });
    return (
        <PageContainer>
            <ProTable<API.ContractHistory, API.ContractHistoryQueryParams>
                actionRef={actionRef}
                pagination={{
                    pageSize: PAGE_SIZE,
                    showTotal: (total, [rangeStart, rangeEnd]) => <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />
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
                        disabled={!checkAccess.createUpdateUser}>
                        <PlusOutlined /> <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
                    </Button>,
                ]}
                columns={columns}
                dataSource={contractHistory}
            />
            <CreateUpdateContractHistory
                modalVisible={createUpdateModalVisible}
                onSubmit={async (value, cb) => {
                    if ((!currentRow || !currentRow?.id)) {
                        value.userId = (user?.id) ?  user?.id : '';
                        value.username =(user?.id) ? user?.username : '';
                        const success = await handleAddContract(value);
                        if (success) {
                            setChangeData(!changeData)
                            handleCreateUpdateModalVisible(false);
                            if (actionRef?.current && actionRef.current?.reloadAndRest) {
                                actionRef?.current?.reloadAndRest();
                            }
                            if (typeof cb === 'function') {
                                cb();
                            }
                        }
                        return;
                    }

                    const success = await handleUpdateContract(value, currentRow?.id);
                    if (success) {
                        setChangeData(!changeData)
                        handleCreateUpdateModalVisible(false);
                        setCurrentRow(undefined);
                        if (actionRef?.current) actionRef?.current.reload();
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
export default ContractPage;
