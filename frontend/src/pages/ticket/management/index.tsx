import { PlusOutlined, UploadOutlined } from '@ant-design/icons';
import { Button, message, Modal } from 'antd';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useIntl, FormattedMessage, useModel, history } from 'umi';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { FormValueType } from './components/UpdateTicket';
import { configColumns } from './columns';
import access from '@/access';
import { PAGE_SIZE } from '@/utils/consts';
import { convertDataCreateRecall, convertDataCreateUpdate } from './helper';
import PagingTotal from '@/pages/users/components/PagingTotal';
import type { ResponseError } from 'umi-request';
import { ROUTES } from '@/consts/route';
import { userIdAndName } from '@/services/lotus/user';
import ExportTicketBtn from './components/ExportTicketBtn';
import { deleteTicket, listTickets, updateTicket } from '@/services/lotus/ticket';
import CreateUpdateTicket from './components/UpdateTicket';
import FilterBar from './components/FilterBar';
import CreateTicket from './components/CreateTicket';
import History from './components/History';
import UploadExcelBtn from './components/UploadExcelBtn';
import { recallRequestTicket } from '@/services/lotus/ticket-request';

const Ticket: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const initValueFilter = useMemo(() => {
    return {
      pageSize: 20,
      current: 1,
      username: '',
      code: '',
      licensePlates: '',
      vehicle: '',
      model: '',
      color: '',
      status: ''
    };
  }, []);
  /**
   * @en-US The pop-up window of the distribution update window
   * */
  const intl = useIntl();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const [createModalVisible, handleCreateModalVisible] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const [currentRow, setCurrentRow] = useState<API.TicketListItem>();
  const [users, setUsers] = useState<API.UserIdAndName[]>([]);
  const [tickets, setTickets] = useState<API.TicketListItem[]>([]);
  const [valueFilter, setValueFilter] = useState<API.TicketQueryParam>(initValueFilter);
  const [historyModalVisible, handleHistoryModalVisible] = useState<boolean>(false);
  const [showInputExcel, setShowInputExcel] = useState(false);

  /**
   * @en-US Add node
   * @param fields
   */
  useEffect(() => {
    async function fetchUserAPI() {
      const dataUsers = await userIdAndName();
      setUsers(dataUsers);
    }
    fetchUserAPI();
  }, []);

  const handleUpdate = async (fields: FormValueType, id?: String) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.updateing',
        defaultMessage: 'Đang tạo....',
      }),
    );
    try {
      await updateTicket(convertDataCreateUpdate(fields), id);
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
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }, { data: data?.data ?? '' }));
      return false;
    }
  };

  const handleRecall = async (fields: FormValueType, id?: String) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.updateing',
        defaultMessage: 'Đang tạo....',
      }),
    );
    try {
      await recallRequestTicket(convertDataCreateRecall(fields));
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
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }, { data: data?.data ?? '' }));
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
      await deleteTicket(id);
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
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }, { data: data?.data ?? '' }));
      return false;
    }
  };

  const handleDelete = (e: API.TicketListItem) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.searchTable.confirmDeleted',
        defaultMessage: 'Bạn chắc chắn muốn xóa!',
      }),
      onOk() {
        handleDeleteFromApi(e.id);
      },
      onCancel() { },
    });
  };

  const handleChangeValueFilter = (value: API.TicketQueryParam) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const columns = configColumns({
    onDelete: handleDelete,
    onUpdate: (e: API.TicketListItem) => {
      handleCreateUpdateModalVisible(true);
      setCurrentRow({ ...e });
    },
    onHistory: (e: API.ProjectListItem) => {
      handleHistoryModalVisible(true);
      setCurrentRow({ ...e });
    },
    checkAccess,
    initialState,
    users,
  });

  return (
    <PageContainer>
      {(checkAccess?.listTicket) && (
        <>
          <CreateTicket
            onCancel={() => {
              handleCreateModalVisible(false);
            }}
            modalVisible={createModalVisible}
            actionRef={actionRef}
          />
          <FilterBar handleChangeFilter={handleChangeValueFilter} valueFilter={valueFilter} />
          <ProTable<API.TicketListItem, API.TicketQueryParam>
            debounceTime={300}
            actionRef={actionRef}
            pagination={{
              showSizeChanger: true,
              pageSize: PAGE_SIZE,
              showTotal: (total, [rangeStart, rangeEnd]) => (<PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />),
            }}
            rowKey="id"
            form={{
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
            toolBarRender={() => {
              return [
                <Button
                  type="primary"
                  key="primary"
                  onClick={() => {
                    handleCreateModalVisible(true);
                  }}
                  disabled={!checkAccess.createTicket}>
                  <PlusOutlined />{' '}
                  <FormattedMessage id="pages.ticket.create" defaultMessage="Thêm vé xe" />
                </Button>,
                <ExportTicketBtn tickets={tickets} disabled={!checkAccess.exportExcelTicket} />,
                <Button
                  type="primary"
                  key="primary"
                  disabled={!checkAccess.createTicket}
                  onClick={() => setShowInputExcel(true)}
                >
                  <UploadOutlined />{' '}
                  <FormattedMessage id="pages.ticket.management.import" defaultMessage="Tải lên Excel" />
                </Button>
              ];
            }}
            params={valueFilter}
            request={(param) => {
              const res = listTickets(param)
              res.then(data => { if (data.data) setTickets(data.data) })
              return res;
            }}
            columns={columns}
          />
        </>
      ) }
      <CreateUpdateTicket
        onSubmit={async (value, cb) => {
          const success = await handleUpdate(value, currentRow?.id);
          if (success) {
            handleCreateUpdateModalVisible(false);
            setCurrentRow(undefined);
            history.push(ROUTES.TICKET_LIST);
            if (actionRef.current && actionRef?.current?.reloadAndRest) {
              actionRef.current.reloadAndRest();
            }
            if (typeof cb === 'function') {
              cb();
            }
          }
        }}
        onRecall={async (value, cb) => {
          const success = await handleRecall(value, currentRow?.userId);
          if (success) {
            handleCreateUpdateModalVisible(false);
            setCurrentRow(undefined);
            history.push(ROUTES.TICKET_LIST);
            if (actionRef.current && actionRef?.current?.reloadAndRest) {
              actionRef.current.reloadAndRest();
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
      <History
        onCancel={() => {
          handleHistoryModalVisible(false);
          setCurrentRow(undefined);
        }}
        modalVisible={historyModalVisible}
        values={currentRow}
      />
      <UploadExcelBtn 
        showInputExcel={showInputExcel} 
        onCancel = {() => {
          setShowInputExcel(false)
        }}
        onReload={() => (actionRef.current && actionRef?.current?.reloadAndRest) && actionRef?.current?.reloadAndRest()}
      />
    </PageContainer>
  );
};

export default Ticket;
