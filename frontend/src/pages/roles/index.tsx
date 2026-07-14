import { PlusOutlined } from '@ant-design/icons';
import { Button, message, Modal } from 'antd';
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useIntl, FormattedMessage, useModel } from 'umi';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { FormValueType } from './components/CreateUpdateForm';
import CreateUpdateForm from './components/CreateUpdateForm';
import { role, addRole, updateRole, removeRole } from '@/services/lotus/role';
import { configColumns } from './columns';
import access from '@/access';
import FilterBar from './components/FilterBar';
import { PAGE_SIZE } from '@/utils/consts';

const RoleList: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  /**
   * @en-US The pop-up window of the distribution update window
   * */
  const intl = useIntl();
  const actionRef = useRef<ActionType>();
  const [currentRow, setCurrentRow] = useState<API.RoleListItem>();
  const [typeForm, setTypeForm] = useState<string>('');

  /**
   * @en-US Add node
   * @param fields
   */
  const handleAdd = async (fields: FormValueType) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.creating', defaultMessage: 'Đang tạo....' }));
    try {
      await addRole({ ...fields });
      hide();
      message.success(intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' }));
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      message.error(
        intl.formatMessage({ id: 'component.message.addedError', defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!' }));
      return false;
    }
  };

  /**
   * @en-US Update node
   *
   * @param fields
   */
  const handleUpdate = async (id: number, fields: FormValueType) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang tạo....' }));
    try {
      await updateRole(id, {
        name: fields.name,
        slug: fields.slug,
        permissions: fields.permissions,
        roleId: fields.roleId
      });
      hide();
      message.success(intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Đã cập nhật thành công.' }));
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      message.error(intl.formatMessage({ id: 'component.message.updatedError', defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!' }));
      return false;
    }
  };

  /**
   * @en-US Update node
   *
   * @param fields
   */
  const handleRemoveFromApi = async (id: number) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.deleting', defaultMessage: 'Đang xóa....' }));
    try {
      await removeRole(id);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.deleted', defaultMessage: 'Đã xóa thành công.' }));
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      message.error(intl.formatMessage({ id: 'component.message.deletedError', defaultMessage: 'Quá trình xóa bị lỗi. Xin thử lại!' }));
      return false;
    }
  };

  const handleRemove = (e: API.RoleListItem) => {
    Modal.confirm({
      title: intl.formatMessage(
        {
          id: 'pages.searchTable.confirmDelete',
          defaultMessage: 'Bạn chắc chắn muốn xóa item này chứ ?',
        },
        {
          name: e.name,
        },
      ),
      onOk() { 
        handleRemoveFromApi(e?.id) },
      onCancel() { },
    });
  };

  const columns = configColumns({
    onDelete: (e: API.RoleListItem) => {
      handleRemove(e);
    },
    onUpdate: (e: API.RoleListItem) => {
      setCurrentRow({ ...e });
      setTypeForm('update');
    },
    checkAccess
  });

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
    };
  }, []);
  const [valueFilter, setValueFilter] = useState<API.RoleQueryParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.RoleQueryParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTable, setDataTable] = useState<API.RoleListItem[]>([]);
  useEffect(() => {
    role(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTable(data?.data || []);
      })
  }, [valueFilter]);

  return (
    <PageContainer>
      <FilterBar
        handleChangeFilter={handleChangeValueFilter}
      />
      <ProTable<API.RoleListItem, API.PageParams>
        actionRef={actionRef}
        pagination={{
          pageSize: 100,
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
              setTypeForm('create');
            }}
            disabled={!checkAccess.createUpdateRole}
          >
            <PlusOutlined /> <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
          </Button>,
        ]}
        options={{
          density: false,
          reload: false,
        }}
        request={role}
        dataSource={dataTable}
        columns={columns}
      />
      {typeForm !== '' && (
        <CreateUpdateForm
          onSubmit={async (value) => {
            if (!currentRow || !currentRow?.id) {
              const success = await handleAdd(value);
              if (success) {
                setTypeForm('');
                setCurrentRow(undefined);
                if (actionRef.current && actionRef.current.reloadAndRest) {
                  actionRef?.current?.reloadAndRest();
                }
                setValueFilter({...valueFilter});
              }
              return;
            }
            const success = await handleUpdate(currentRow?.id, value);
            if (success) {
              setTypeForm('');
              setCurrentRow(undefined);
              if (actionRef.current && actionRef.current.reloadAndRest) actionRef.current.reloadAndRest();
              setValueFilter({...valueFilter});
            }
          }}
          onCancel={() => {
            setTypeForm('');
            setCurrentRow(undefined);
          }}
          modalVisible={typeForm !== ''}
          values={currentRow || {}}
          type={typeForm}
        />
      )}
    </PageContainer>
  );
};

export default RoleList;
