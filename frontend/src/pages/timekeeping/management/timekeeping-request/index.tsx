import React, { useEffect, useRef, useState } from 'react';
import { FormattedMessage, useIntl, useModel } from 'umi';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { Button, message } from 'antd';
import access from '@/access';
import { configColumnsRequest } from './timekeepingRequestColumns';
import { handleCreateRequests, leaderConfirm, leaderConfirmMultiple, leaderReject, listErrorTimekeeping } from '@/services/lotus/timekeeping-errors';
import { convertDataCreate } from '../helper';
import CreateRequestTimeKeeping from './CreateRequestTimeKeeping';
import ExportToExcel from './ExportToExcel';
import { getCompany } from '@/services/lotus/company';
import { getListDepartment } from '@/services/lotus/departments';
import ConfirmForm from './ConfirmForm';
import { MultipleTimeKeeping, TimekeepingErrorStatus } from '@/consts/timekeeping-error';
import { CheckCircleOutlined } from '@ant-design/icons';
import type { ResponseError } from 'umi-request';
const Request: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const intl = useIntl();
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const [currentRow, setCurrentRow] = useState<API.TimeKeepingErrorListItem>();
  const [createModalVisible, handleCreateModalVisible] = useState<boolean>(false);
  const [date, setDate] = useState('');
  const [listDataTimeKeeping, setListDataTimeKeeping] = useState<API.TimeKeepingErrorListItem[]>([]);
  const [listCompany, setListCompany] = useState([]);
  const [departments, setDepartments] = useState<API.DepartmentList>();
  const [idTimekeepingError, setIdTimekeepingError] = useState<String | undefined>('');
  const [typeApprove, setTypeApprove] = useState<String>('');
  const [confirmModalVisible, handleConfirmModalVisible] = useState<boolean>(false);
  const [listTimekeepingError, setListTimekeepingError] = useState<API.TimekeepingErrorId[]>([]);
  useEffect(() => {
    Promise.resolve(getCompany()).then((data: any) => {
      setListCompany(data?.data.map((d: any) => {
        return { label: d?.code || '', value: d?.id }
      }));
    });
    Promise.resolve(getListDepartment()).then((data: any) => {
      setDepartments(data?.data.map((d: any) => {
        return { label: d?.code || '', value: d?.id || '' }
      }));
    });

  }, [])
  const handleConfirmRejectFromApi = async (id: String, payload: any) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
    try {
      if (typeApprove === TimekeepingErrorStatus.CONFIRM && checkAccess?.confirmTimekeepingErrorManagement) {
        await leaderConfirm(id);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã chấp thuận!' }));
        if (actionRef.current) actionRef.current.reload();
        return true;
      }
      if (typeApprove === TimekeepingErrorStatus.REJECTED && listTimekeepingError) {
        await leaderReject(id, payload);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.rejectHandle', defaultMessage: 'Đã từ chối!' }));
        if (actionRef.current) actionRef.current.reload();
        return true;
      }
      if (typeApprove === MultipleTimeKeeping && checkAccess?.confirmTimekeepingErrorManagement && listTimekeepingError) {
        const multipleTimekeepingError: API.MultipleTimekeepingError = {
          listTimekeepingErrorId: listTimekeepingError
        }
        await leaderConfirmMultiple(multipleTimekeepingError);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã chấp thuận!' }));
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
  const requestColumns = configColumnsRequest({
    checkAccess,
    listCompany,
    departments,
    onConfirm: (e: API.TimeKeepingErrorListItem, type) => {
      setIdTimekeepingError(e.id);
      setTypeApprove(type);
      handleConfirmModalVisible(true);
    },
    onCreate: (e: API.TimeKeepingErrorListItem) => {
      handleCreateModalVisible(true);
      var customRequest = e;
      setCurrentRow({ ...customRequest });
    },
    currentUser: initialState?.currentUser,
  })
  const handleAddRequests = async (value: any, id?: string) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );
    return await handleCreateRequests(id, convertDataCreate(value))
      .then(() => {
        hide();
        message.success(
          intl.formatMessage({
            id: 'component.message.addedSuccessfully',
            defaultMessage: 'Thêm mới thành công!'
          })
        );
        return true;
      })
      .catch((e: any) => {
        message.error(
          intl.formatMessage({
            id: 'component.message.addedError',
            defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!'
          })
        );
        return false;
      });
  };
  useEffect(() => {
    Promise.resolve(listErrorTimekeeping()).then((data: any) => {
      setListDataTimeKeeping(data?.data.map((d: any) => {
        return { ...d, label: d?.username || '', value: d?.id || '' }
      }))
    })
  }, [])

  return (
    <PageContainer>
      <ProTable<API.TimeKeepingErrorListItem, API.TimekeepingErrorQueryParams>
        search={{ 
          labelWidth: 120,
          defaultCollapsed: false,
          collapseRender: false,
         }}
         options={{
          reload:false,
          density: false
        }}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => { handleCreateModalVisible(true); }}
            disabled={checkAccess.createRequestsTimeKeeping}
          >
            <FormattedMessage id="pages.timekeeping.create" defaultMessage="Create Request" />
          </Button>,
          <div>{(checkAccess?.exportExcelTimekeepingError) && (
            <ExportToExcel listDataTimeKeeping={listDataTimeKeeping} text='Export' date={date} />
          )}
          </div>,
        ]}
        actionRef={actionRef}
        request={(param) => {
          const res = listErrorTimekeeping(param)
          res.then(data => { if (data.data) setListDataTimeKeeping(data.data) })
          return res;
        }}
        columns={requestColumns}
        onSubmit={params => { if (params?.time) setDate(params?.time) }}
      />
      <CreateRequestTimeKeeping
        modalVisible={createModalVisible}
        onCancel={() => { handleCreateModalVisible(false); }}
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAddRequests(value, currentRow?.id);
            if (success) {
              handleCreateModalVisible(false);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            return;
          }
        }}
        values={currentRow}
      />
      <ConfirmForm
        onSubmit={async (value, cb) => {
          const success = await handleConfirmRejectFromApi(idTimekeepingError || '', value);
          if (success) {
            handleConfirmModalVisible(false);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') cb();
          }
        }}
        onCancel={() => {
          handleConfirmModalVisible(false);
        }}
        typeApprove={typeApprove}
        modalVisible={confirmModalVisible}
        checkAccess={checkAccess}
      />
    </PageContainer>
  )
}
export default Request;




