import { PlusOutlined } from '@ant-design/icons';
import { Button, message, Modal } from 'antd';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useIntl, FormattedMessage, useModel, history } from 'umi';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { configColumns } from './columns';
import access from '@/access';
import { PAGE_SIZE } from '@/utils/consts';
import CreateUpdateRequest, { FormValueType } from './components/CreateUpdateForm';
import {
  addCustomer,
  deleteCustomer,
  listCustomer,
  updateCustomer,
} from '@/services/lotus/customer';
import { convertDataCreate, convertDataUpdate } from './helper';
import { ROUTES } from '@/consts/route';
import { createMarket, listMarket } from '@/services/lotus/market';
import CreateMarket from './components/CreateMarket';
import FilterBar from './components/FilterBar';

const UserList: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  /**
   * @en-US The pop-up window of the distribution update window
   * */
  const intl = useIntl();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const [createMarketModal, handleCreateMarketModal] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const [currentRow, setCurrentRow] = useState<API.CustomerListItem>();
  const [markets, setMarkets] = useState<API.MarketListItem[]>([])
  const [updateMarket, setUpdateMarket] = useState<boolean>(false)

  useEffect(() => {
    async function getData() {
      const dataMarkets = await listMarket();
      setMarkets(dataMarkets.data || []);
    }
    getData();
  }, [updateMarket])

  /**
   * @en-US Add node
   * @param fields
   */
  const handleAdd = async (fields: FormValueType) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      })
    );
    try {
      await addCustomer(convertDataCreate(fields));
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.addedSuccessfully',
          defaultMessage: 'Thêm mới thành công!'
        })
      );
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      message.error(
        intl.formatMessage({
          id: 'component.message.addedError',
          defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!'
        })
      );
      return false;
    }
  };

  const handleAddMarket = async (fields: FormValueType) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      })
    );
    try {
      await createMarket(fields);
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.addedSuccessfully',
          defaultMessage: 'Thêm mới thành công!'
        })
      );
      setUpdateMarket(!updateMarket)
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      message.error(
        intl.formatMessage({ 
          id: 'component.message.errorSameCode',
          defaultMessage: 'Mã đã tồn tại!'
        })
      );
      return false;
    }
  };

  const handleUpdate = async (fields: FormValueType, id?: String) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.updateing',
        defaultMessage: 'Đang cập nhật....',
      }),
    );
    try {
      await updateCustomer(convertDataUpdate(fields), id);
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.updated',
          defaultMessage: 'Cập nhật thành công!',
        }),
      );
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      message.error(
        intl.formatMessage({
          id: 'component.message.updatedError',
          defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!',
        }),
      );
      console.log(error);
      return false;
    }
  };

  const handleDeleteFromApi = async (id?: String) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.deleting',
        defaultMessage: 'Đang xóa ...',
      }),
    );
    try {
      await deleteCustomer(id);
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.deleted',
          defaultMessage: 'Đã xóa thành công!'
        })
      );
      if (actionRef.current) actionRef.current.reload();
      setValueFilter({...valueFilter});
      return true;
    } catch (e) {
      hide();
      message.error(
        intl.formatMessage({
          id: 'component.message.deletedError',
          defaultMessage: 'Xóa lỗi!',
        }),
      );
      if (actionRef.current) actionRef.current.reload();
      return false;
    }
  };

  const handleDelete = (e: API.CustomerListItem) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.searchTable.confirmDeleted',
        defaultMessage: 'Bạn chắc chắn muốn xóa!'
      }),
      onOk() { handleDeleteFromApi(e.id) },
      onCancel() { },
    });
  };

  const columns = configColumns({
    onDelete: handleDelete,
    onUpdate: (e: API.CustomerListItem) => {
      handleCreateUpdateModalVisible(true);
      setCurrentRow(e);
    },
    checkAccess,
    markets: markets,
  });

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
    };
  }, []);

  const [valueFilter, setValueFilter] = useState<API.CustomerQueryParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.CustomerQueryParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };
  const [dataTable, setDataTable] = useState<API.CustomerListItem[]>();
  useEffect(() => {
    listCustomer(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTable(data?.data || []);
      })
  }, [valueFilter]);

  return (
    <PageContainer>
       <FilterBar
        handleChangeFilter={handleChangeValueFilter}
        markets={markets}
      />
      <ProTable<API.CustomerListItem, API.CustomerQueryParams>
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          pageSize: PAGE_SIZE,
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
        options={{
          density: false,
          reload: false,
        }}
        search={false}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              handleCreateUpdateModalVisible(true);
            }}
            disabled={!checkAccess.createUpdateCustomer}
          >
            <PlusOutlined /> <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
          </Button>,
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              handleCreateMarketModal(true);
            }}
            disabled={!checkAccess.createUpdateMarket}
          >
            <PlusOutlined /> <FormattedMessage id="pages.searchTable.createUpdateForm.newMarket" defaultMessage="Tạo thị trường" />
          </Button>,
        ]}
        request={listCustomer}
        columns={columns}
        dataSource={dataTable}
      />
      <CreateUpdateRequest
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAdd(value);
            if (success) {
              handleCreateUpdateModalVisible(false);
              history.push(ROUTES.CUSTOMERS_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
            return;
          }

          const success = await handleUpdate(value, currentRow?.id);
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
        modalVisible={createUpdateModalVisible}
        markets={markets}
        values={currentRow}
      />
      <CreateMarket
        onCancel={() => handleCreateMarketModal(false)}
        onSubmit={async(value: API.MarketCreateForm) => {
          const success = await handleAddMarket(value)
          if (success) {
            handleCreateMarketModal(false)
            history.push(ROUTES.CUSTOMERS_LIST);
          }else handleCreateMarketModal(false)
        }}
        modalVisible={createMarketModal} 
      />
    </PageContainer>
  );
};

export default UserList;
