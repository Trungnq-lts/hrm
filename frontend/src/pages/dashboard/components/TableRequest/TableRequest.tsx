import access from '@/access';
import { requestStatus } from '@/consts/request';
import PagingTotal from '@/pages/users/components/PagingTotal';
import { getMyRequests, meMyRequests } from '@/services/lotus/me';
import { approveRequest, deleteRequest, rejectRequest, reviewRequest } from '@/services/lotus/request';

import { PAGE_SIZE } from '@/utils/consts';
import { PageContainer } from '@ant-design/pro-components';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { message, Modal } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useIntl, useModel, history } from 'umi';
import { configColumns } from './columnRequest';
import type { ResponseError } from 'umi-request';
import ApproveForm from './ApproveForm';
import { ROUTES } from '@/consts/route';
import FilterBar from './FilterBar';


const TableRequest = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const actionRef = useRef<ActionType>();
  const intl = useIntl();

  const [createApproveModalVisible, handleCreateApproveModalVisible] = useState<boolean>(false);
  const [typeApprove, setTypeApprove] = useState<any>('');
  const [idRequest, setIdRequest] = useState<String | undefined>('');
  const [listRequest, setListRequest] = useState<API.RequestID[]>([]);

  const handleApproveRejectFromApi = async (id?: String, note?: API.RequestListItem) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
    try {
      if (typeApprove === requestStatus.APPROVED) {
        await approveRequest(id, note);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã chấp thuận!' }));
        if (actionRef.current) actionRef.current.reload();
        return true;
      }
      if (typeApprove === requestStatus.REJECTED) {
        await rejectRequest(id, note);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.rejectHandle', defaultMessage: 'Đã chấp thuận!' }));
        if (actionRef.current) actionRef.current.reload();
        return true;
      }
      return true;
    } catch (error) {
      hide();
      message.error(intl.formatMessage({ id: 'component.message.approveRejectHanleError', defaultMessage: 'Xử lý lỗi. Thử lại!' }));
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      if (actionRef.current) actionRef.current.reload();
      return false;
    }
  };

  const handleReview = async (data?: API.RequestReview) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
    try {
      await reviewRequest(data);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.reviewHandle', defaultMessage: 'Đã review!' }));
      if (actionRef.current) actionRef.current.reload();
      return true;
    } catch (error) {
      hide();
      message.error(intl.formatMessage({ id: 'component.message.approveRejectHanleError', defaultMessage: 'Xử lý lỗi. Thử lại!' }));
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      if (actionRef.current) actionRef.current.reload();
      return false;
    }
  };

  const handleApproveReject = (id?: String, data?: API.RequestListItem) => {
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

  const handleDeleteFromApi = async (id?: string) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.deleting',
        defaultMessage: 'Đang xóa ...',
      }),
    );
    try {
      await deleteRequest(id);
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

  const handleDelete = (e: API.ProjectListItem) => {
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
  const columns = configColumns({
    onApprove: (e: API.RequestListItem, type) => {
      setIdRequest(e.id);
      setTypeApprove(type);
      handleCreateApproveModalVisible(true);
    },
    onReview: (e: API.RequestListItem, type, checked) => {
      let list = listRequest;
      if (checked && e?.id) {
        list.push({ id: e?.id })
      } else {
        list = listRequest.filter(item => item?.id !== e?.id)
      }
      setListRequest(list);
    },
    onDelete: handleDelete,
    listRequest,
    checkAccess,
  });

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      status: requestStatus.PENDING,
    };
  }, []);
  const [valueFilter, setValueFilter] = useState<API.RequestQueryParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.RequestQueryParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTable, setDataTable] = useState<API.RequestListItem[]>([]);
  useEffect(() => {
    meMyRequests(valueFilter, { current: 1, })
      .then((data) => {
        setDataTable(data.data || []);
      })
  }, [valueFilter]);
  return (
    <PageContainer>
      <FilterBar
        handleChangeFilter={handleChangeValueFilter}
      />
      <ProTable<API.RequestListItem, API.RequestQueryParams>
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          pageSize: PAGE_SIZE,
          showTotal: (total, [rangeStart, rangeEnd]) => <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />,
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
        request={meMyRequests}
        options={{ density: false, reload: false}}
        dataSource={dataTable}
        columns={columns}
      />
    </PageContainer>
  );
};
export default TableRequest;
