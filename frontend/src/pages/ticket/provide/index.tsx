import access from '@/access';
import { ShowTotal } from '@/components/Common/TableShowTotal';
import { requestTicketStatus } from '@/consts/ticket-request';
import { ROUTES } from '@/consts/route';
import { userIdAndName } from '@/services/lotus/user';
import { PAGE_SIZE } from '@/utils/consts';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { message, Modal } from 'antd';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { history, useIntl, useModel } from 'umi';
import type { ResponseError } from 'umi-request';
import { configColumns } from './columns';
import type { FormValueType } from './components/CreateUpdateRequest';
import CreateUpdateRequest from './components/CreateUpdateRequest';
import { convertDataCreate, convertDataUpdate } from './helper';
import {
  addRequestTicket,
  approveRequestTicket,
  deleteRequestTicket,
  listProvideRequestTicket,
  rejectRequestTicket,
  updateRequestTicket
} from '@/services/lotus/ticket-request';
import ApproveForm from './components/ApproveForm';
import FilterBar from './components/FilterBar';

const ProvideTicket: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const initValueFilter = useMemo(() => {
    return {
      pageSize: 20,
      current: 1,
      username: '',
      fullname: '',
      licensePlates: '',
      vehicle: '',
      model: '',
      color: '',
      type: '',
      status: requestTicketStatus.PENDING
    };
  }, []);
  /**
   * @en-US The pop-up window of the distribution update window
   * */
  const intl = useIntl();
  const [createApproveModalVisible, handleCreateApproveModalVisible] = useState<boolean>(false);
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const [typeApprove, setTypeApprove] = useState<any>('');
  const [idRequest, setIdRequest] = useState<String | undefined>('');
  const [currentRow, setCurrentRow] = useState<API.RequestTicketListItem>();
  const [users, setUsers] = useState<API.UserIdAndName[]>([]);
  const [valueFilter, setValueFilter] = useState<API.RequestTicketQueryParams>(initValueFilter);


  useEffect(() => {
    Promise.all([userIdAndName()]).then(data => {
      const [dataUsers] = data;
      setUsers(dataUsers);
    })
  }, []);

  /**
   * @en-US Add node
   * @param fields
   */
  const handleAdd = async (fields: FormValueType, id?: string) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.creating', defaultMessage: 'Đang tạo....', }));
    try {
      await addRequestTicket(convertDataCreate(fields, id));
      hide();
      message.success(intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' }));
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
      await updateRequestTicket(convertDataUpdate(fields), id);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Cập nhật thành công!' }));
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  const handleDeleteFromApi = async (id?: string) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.deleting',
        defaultMessage: 'Đang xóa ...',
      }),
    );
    try {
      await deleteRequestTicket(id);
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.deleted',
          defaultMessage: 'Đã xóa thành công!',
        }),
      );

      if (actionRef.current) {
        actionRef.current.reload();
      }
      return true;
    } catch (e) {
      hide();
      const error = e as ResponseError<API.ResError>;
      const { data } = error;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  const handleDelete = (e: API.RequestTicketListItem) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.searchTable.confirmDeleted',
        defaultMessage: 'Bạn chắc chắn muốn xóa!',
      }),
      onOk() {
        handleDeleteFromApi(e?.id);
      },
      onCancel() { },
    });
  };

  const handleApproveBtnClicked = (e: API.RequestTicketListItem, type: string) => {
    setIdRequest(e.id);
    setTypeApprove(type);
    handleCreateApproveModalVisible(true);
  }

  const handleApproveRejectFromApi = async (id?: String, note?: API.RequestTicketListItem) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
    try {
      if (typeApprove === requestTicketStatus.APPROVED) {
        await approveRequestTicket(id, note);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã chấp thuận!' }));
        if (actionRef.current) actionRef.current.reload();
        return true;
      }
      if (typeApprove === requestTicketStatus.REJECTED) {
        await rejectRequestTicket(id, note);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.rejectHandle', defaultMessage: 'Đã chấp thuận!' }));
        if (actionRef.current) actionRef.current.reload();
        return true;
      }
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }, { username: data?.data?.username ?? '' }));
      if (actionRef.current) actionRef.current.reload();
      return false;
    }
  };

  const handleApproveReject = (id?: String, data?: API.RequestTicketListItem) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.request.createForm.confirmModal',
        defaultMessage: 'Bạn có chắc không',
      }),
      async onOk() {
        await handleApproveRejectFromApi(id || '', data);
      },
      onCancel() { },
    });
    return true;
  };

  const handleChangeValueFilter = (value: API.RequestTicketQueryParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const columns = configColumns({
    onApprove: handleApproveBtnClicked,
    onUpdate: async (e: API.RequestTicketListItem) => {
      handleCreateUpdateModalVisible(true);
      setCurrentRow({ ...e });
    },
    onDelete: handleDelete,
    checkAccess,
    currentUser: initialState?.currentUser,
  });

  return (
    <PageContainer>
      <FilterBar handleChangeFilter={handleChangeValueFilter} valueFilter={valueFilter} />
      <ProTable<API.RequestTicketListItem, API.RequestTicketQueryParams>
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          showSizeChanger: true,
          showQuickJumper: true,
          pageSize: PAGE_SIZE,
          showTotal: (total, range) => <ShowTotal total={total} range={range} />
        }}
        rowKey="id"
        form={{
          ignoreRules: false,
          syncToUrl: (values, type) => {
            if (type === 'get') {
              return {
                ...values,
                created_at: [values.startTime, values.endTime],
              };
            }
            return values;
          },
        }}
        search={false}
        params={valueFilter}
        request={(p, option) => {
          const res = listProvideRequestTicket(p, option);
          return res;
        }}
        toolBarRender={() => []}
        columns={columns}
      />
      <CreateUpdateRequest
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAdd(value, initialState?.currentUser?.id);
            if (success) {
              handleCreateUpdateModalVisible(false);
              history.push(ROUTES.TICKET_PROVIDE);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
            return;
          }

          const success = await handleUpdate(value, currentRow.id);
          if (success) {
            handleCreateUpdateModalVisible(false);
            setCurrentRow(undefined);
            history.push(ROUTES.TICKET_PROVIDE);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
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
        users={users}
      />
      <ApproveForm
        onSubmit={async (value, cb) => {
          const valueApproveReject: API.RequestTicketListItem = {
            ...value,
          };
          if (typeApprove === requestTicketStatus.APPROVED) {
            const success = await handleApproveRejectFromApi(idRequest || '', valueApproveReject);
            if (success) {
              handleCreateApproveModalVisible(false);
              history.push(ROUTES.TICKET_PROVIDE);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
          }

          if (typeApprove === requestTicketStatus.REJECTED) {
            const success = await handleApproveReject(idRequest, valueApproveReject);
            if (success) {
              handleCreateApproveModalVisible(false);
              history.push(ROUTES.TICKET_PROVIDE);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
          }
        }}
        onCancel={() => {
          handleCreateApproveModalVisible(false);
        }}
        typeApprove={typeApprove}
        modalVisible={createApproveModalVisible}
      />
    </PageContainer>
  );
};

export default ProvideTicket;
