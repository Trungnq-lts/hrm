import { PlusOutlined } from '@ant-design/icons';
import { Button, message, Modal } from 'antd';
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useIntl, FormattedMessage, useModel, history } from 'umi';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { configColumns } from './columns';
import access from '@/access';
import { PAGE_SIZE } from '@/utils/consts';
import CreateUpdateRequest, { FormValueType } from './components/CreateUpdateForm';
import { convertDataCreate, convertDataUpdate } from './helper';
import { addHoliday, deleteHoliday, listHoliday, updateHoliday } from '@/services/lotus/holiday';
import type { ResponseError } from 'umi-request';
import { ROUTES } from '@/consts/route';
import FilterBar from './components/FilterBar';
import moment from 'moment';

export interface ValueFilter {
  period?: moment.Moment;
  holiday?: string
}

const UserList: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  /**
   * @en-US The pop-up window of the distribution update window
   * */
  const intl = useIntl();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const [currentRow, setCurrentRow] = useState<API.HolidayListItem>();
  const [dataTable, setDataTable] = useState([])

  const initFilter = useMemo(() => {
    return {
      period: moment(),
      holiday: 'ALL'
    } as ValueFilter;
  }, []);
  const [valueFilter, setValueFilter] = useState<ValueFilter>(initFilter);

  useEffect(() => {
    const newFilter = {
      startAt: valueFilter.period ? `${valueFilter.period?.year()}-${(valueFilter.period?.month() as number + 1).toString().padStart(2, '0')}` : undefined,
      type: valueFilter.holiday === "ALL" ? undefined : valueFilter.holiday
    }
    const getHolidayList = async () => {
      const res = await listHoliday(newFilter)
      setDataTable(res.data as Array<never>)
    }
    getHolidayList()
  }, [valueFilter]);

  /**
   * @en-US Add node
   * @param fields
   */
  const handleAdd = async (fields: FormValueType) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.creating', defaultMessage: 'Đang tạo....' }));
    try {
      await addHoliday(convertDataCreate(fields));
      hide();
      message.success(intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' }));
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg, }));
      return false;
    }
  };

  const handleUpdate = async (fields: FormValueType, id?: String) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật....' }));
    try {
      await updateHoliday(convertDataUpdate(fields), id);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Cập nhật thành công!' }));
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg, }));
      return false;
    }
  };

  const handleDeleteFromApi = async (id?: String) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.deleting', defaultMessage: 'Đang xóa ...' })
    );
    try {
      await deleteHoliday(id);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.deleted', defaultMessage: 'Đã xóa thành công!' }));
      if (actionRef.current) actionRef.current.reload();
      setValueFilter({...valueFilter});
      return true;
    } catch (e) {
      hide();
      message.error(intl.formatMessage({ id: 'component.message.deletedError', defaultMessage: 'Xóa lỗi!' }));
      if (actionRef.current) actionRef.current.reload();
      return false;
    }
  };

  const handleDelete = (e: API.CustomerListItem) => {
    Modal.confirm({
      title: intl.formatMessage({ id: 'pages.searchTable.confirmDeleted', defaultMessage: 'Bạn chắc chắn muốn xóa!' }),
      onOk() { handleDeleteFromApi(e?.id); },
      onCancel() { },
    });
  };

  const columns = configColumns({
    onDelete: handleDelete,
    onUpdate: (e: API.HolidayListItem) => {
      handleCreateUpdateModalVisible(true);
      let customHoliday = e;
      customHoliday.dateRange = [customHoliday?.startAt, customHoliday?.endAt];
      setCurrentRow({ ...customHoliday });
    },
    checkAccess
  });

  const showing = (rangeStart: number, rangeEnd: number, total: number) => {
    return intl.formatMessage(
      {
        id: 'pages.table.pagination',
        defaultMessage: 'Hiển thị {rangeStart} - {rangeEnd} trên {total} bản ghi',
      },
      {
        rangeStart: rangeStart, rangeEnd: rangeEnd, total: total
      }
    );
  };

  return (
    <PageContainer
    >
      <div
        style={{
          border: '1px solid #eeee',
          marginBottom: '10px',
          padding: '10px 10px',
          background: '#ffff',
          borderRadius: 5,
        }}>
        <FilterBar valueFilter={valueFilter} setValueFilter={setValueFilter} />
        <CreateUpdateRequest
          onSubmit={async (value, cb) => {
            if (!currentRow || !currentRow?.id) {
              const success = await handleAdd(value);
              if (success) {
                handleCreateUpdateModalVisible(false);
                history.push(ROUTES.SETTING_HOLIDAY);
                if (actionRef.current && actionRef.current.reloadAndRest) actionRef?.current?.reloadAndRest();
                if (typeof cb === 'function') cb();
              }
              return;
            }

            const success = await handleUpdate(value, currentRow?.id);
            if (success) {
              handleCreateUpdateModalVisible(false);
              setCurrentRow(undefined);
              history.push(ROUTES.SETTING_HOLIDAY);
              if (actionRef.current && actionRef.current.reloadAndRest) actionRef?.current?.reloadAndRest();
              if (typeof cb === 'function') cb();
            }
          }}
          onCancel={() => {
            handleCreateUpdateModalVisible(false);
            setCurrentRow(undefined);
          }}
          modalVisible={createUpdateModalVisible}
          values={currentRow}
        />

      </div>
      <ProTable<API.HolidayListItem, API.HolidayQueryParams>
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          pageSize: PAGE_SIZE,
          showTotal: (total, range) => <div>{showing(range[0], range[1], total)}</div>,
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
        search={false}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => { handleCreateUpdateModalVisible(true); }}
            disabled={!checkAccess.holidaySetting}
          >
            <PlusOutlined /> <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
          </Button>,
        ]}
        options={{
          density: false,
          reload: false,
        }}
        request={listHoliday}
        columns={columns}
        dataSource={dataTable}
      />
    </PageContainer>
  );
};

export default UserList;
