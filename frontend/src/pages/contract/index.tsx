import access from '@/access';
import {
  addContract,
  deleteContract,
  listContract,
  listContractSelect,
  updateContract,
} from '@/services/lotus/contracts';
import { usersContract } from '@/services/lotus/user';
import { PAGE_SIZE } from '@/utils/consts';
import { PlusOutlined } from '@ant-design/icons';
import TabPane from '@ant-design/pro-card/lib/components/TabPane';
import { PageContainer } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { Button, message, Modal, Tabs } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FormattedMessage, useIntl, useModel } from 'umi';
import PagingTotal from '../users/components/PagingTotal';
import { configColumns } from './column';
import CreateUpdateContract from './component/CreateUpdateContract';
import { configColumnsStatics } from './statics/columnStatics';
import ExportStaticContract from './statics/ExportStaticContract';
import FilterBar from './component/FilterBar';
import FilterBarStatic from './statics/FilterBarStatic';

const ContractPage: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const actionRef = useRef<ActionType>();
  const intl = useIntl();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const [activeTab, setActiveTabs] = useState('1');
  const [contract, setContract] = useState<API.ContractList>();
  const [dataUserContract, setDataUserContract] = useState<any[]>([])
  const [currentRow, setCurrentRow] = useState<API.Contract>();

  const handleAddContract = async (values: API.Contract) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );
    return await addContract(values)
      .then(() => {
        hide();
        message.success(
          intl.formatMessage({
            id: 'component.message.addedSuccessfully',
            defaultMessage: 'Thêm mới thành công!',
          }),
        );
        setValueFilter({...valueFilter})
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

  const handleUpdateContract = async (values: API.Contract, id: string) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.updateing',
        defaultMessage: 'Đang cập nhật....',
      })
    );
    return await updateContract(values, id)
      .then(() => {
        hide();
        message.success(
          intl.formatMessage({
            id: 'component.message.updated',
            defaultMessage: 'Cập nhật thành công!'
          })
        );
        setValueFilter({...valueFilter})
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
  const handleDelete = (e: API.Contract) => {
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
    await deleteContract(id)
      .then(() => {
        hide();
        message.success(
          intl.formatMessage({
            id: 'component.message.deleted',
            defaultMessage: 'Đã xóa thành công!',
          }),
        );
        setValueFilter({...valueFilter})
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
    if (actionRef.current) actionRef.current.reload();
  };
  const columns = configColumns({
    onDelete: handleDelete,
    onUpdate: (e: API.Contract) => {
      handleCreateUpdateModalVisible(true);
      setCurrentRow(e);
    },
    checkAccess
  });

  useEffect(() => {
    async function fetchDepartmentAPI() {
      const dataContract = await listContractSelect();
      const userContract = await usersContract({ current: 1, pageSize: PAGE_SIZE, });
      setContract(dataContract || []);
      setDataUserContract(userContract?.data || [])
    }
    fetchDepartmentAPI();
  }, [])

  const fetchContract = () => {
    let rs: any = [];
    const data = contract?.data;
    if (data && data.length > 0)
      for (const r of data) {
        rs.push({ label: r?.name || '', value: r?.id || '', code: r?.code || '' });
      }
    return rs;
  };
  const dataContract = fetchContract();

  const columnsStat = configColumnsStatics({
    checkAccess,
    fetchContract: dataContract,
    listContract: contract || [],
  });

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
      name: '',
      code: '',
    };
  }, []);
  const [valueFilter, setValueFilter] = useState<API.ContractQueryParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.ContractQueryParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTable, setDataTable] = useState<API.ContractQueryParams[]>([]);
  useEffect(() => {
    listContract(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTable(data?.data || []);
      })
  }, [valueFilter]);

  
  const initValueFilterStatic = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
      fullname: '',
    };
  }, []);

  const [valueFilterStatic, setValueFilterStatic] = useState<API.ContractQueryParams>(initValueFilterStatic);

  const handleChangeValueFilterStatic = (value: API.ContractQueryParams) => {
    setValueFilterStatic({ ...valueFilterStatic, ...value });
  };
  const [dataTableStatic, setDataTableStatic] = useState<API.UserListItem[]>();
  useEffect(() => {
    usersContract(valueFilterStatic, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTableStatic(data?.data || []);
      })
  }, [valueFilterStatic]);

  return (
    <PageContainer>
      <Tabs onChange={(key) => setActiveTabs(key)} defaultActiveKey={activeTab} type="card">
        <TabPane
          tab={<FormattedMessage id={'pages.contract.typesContract'} defaultMessage='Loại hợp đồng' />}
          key="1"
        >
          <FilterBar
            handleChangeFilter={handleChangeValueFilter}
            contracts={contract?.data || []}
          />
          <ProTable<API.Contract, API.ContractQueryParams>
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
                disabled={!checkAccess.createUpdateCustomer}>
                <PlusOutlined /> <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
              </Button>,
            ]}
            columns={columns}
            request={listContract}
            options={{
              density: false,
              reload: false,
            }}
            dataSource={dataTable}
          />
          <CreateUpdateContract
            modalVisible={createUpdateModalVisible}
            onSubmit={async (value, cb) => {
              if (!currentRow || !currentRow?.id) {
                const success = await handleAddContract(value);
                if (success) {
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
        </TabPane>
        <TabPane
          tab={<FormattedMessage id={'pages.contract.staticsContract'} defaultMessage='Thống kê' />}
          key="2"
        >
          <FilterBarStatic
            handleChangeFilter={handleChangeValueFilterStatic}
            contracts={contract?.data || []}
          />
          <ProTable<API.UserListItem, API.UserQueryParams>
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
            options={{ density: false, reload: false }}
            search={false}
            toolBarRender={() => [
              <ExportStaticContract dataUserContracts={dataUserContract} />
            ]}
            columns={columnsStat}
            dataSource={dataTableStatic}
          />
        </TabPane >
      </Tabs>
    </PageContainer>
  );
};
export default ContractPage;
