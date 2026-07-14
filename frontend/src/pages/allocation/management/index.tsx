import { PlusOutlined } from '@ant-design/icons';
import { Button, message } from 'antd';
import React, { useState, useRef } from 'react';
import { useIntl, FormattedMessage, useModel, history } from 'umi';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { configColumns } from './columns';
import access from '@/access';
import { PAGE_SIZE } from '@/utils/consts';
import CreateUpdateRequest, { FormValueType } from './components/CreateUpdateForm';
import { convertDataCreate, convertDataUpdate } from './helper';
import {
  addAllocation,
  updateAllocation,
  listAllocation,
} from '@/services/lotus/allocations';
import BtnExport from './components/ExportToExcel';
import moment from 'moment';

const UserList: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  /**
   * @en-US The pop-up window of the distribution update window
   * */
  const intl = useIntl();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const [currentRow, setCurrentRow] = useState<API.AllocationListItem>();
  /**
   * @en-US Add node
   * @param fields
   */
  const handleAdd = async (fields: FormValueType) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );
    try {
      await addAllocation(convertDataCreate(fields));

      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.addedSuccessfully',
          defaultMessage: 'Thêm mới thành công!',
        }),
      );
      return true;
    } catch (error) {
      hide();
      message.error(
        intl.formatMessage({
          id: 'component.message.addedError',
          defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!',
        }),
      );
      console.log(error);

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
      await updateAllocation(convertDataUpdate(fields), id);
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.updated',
          defaultMessage: 'Cập nhật thành công!',
        }),
      );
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

  const columns = configColumns({
    onUpdate: (e: API.AllocationListItem) => {
      handleCreateUpdateModalVisible(true);
      var customAllocation = e;
      customAllocation.dateRange = [customAllocation.startAt, customAllocation.endAt];
      setCurrentRow({ ...customAllocation });
      setCurrentRow(e);
    },
    checkAccess,
  });

  return (
    <PageContainer>
      <ProTable<API.AllocationListItem, API.AllocationQueryParams>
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
          }
        }}
        search={{
          labelWidth: 120,
        }}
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
          <BtnExport month={moment().month() + 1} text={'Export'} />,
        ]}
        request={listAllocation}
        columns={columns}
      />
      <CreateUpdateRequest
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAdd(value);
            if (success) {
              handleCreateUpdateModalVisible(false);
              history.push('/allocation/management');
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
        values={currentRow}
      />
    </PageContainer>
  );
};

export default UserList;
