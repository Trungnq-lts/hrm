import access from '@/access';
import { MultipleTimeKeeping, TimekeepingErrorStatus } from '@/consts/timekeeping-error';
import { getListDepartment } from '@/services/lotus/departments';
import { autoCreateRequest, deleteTimekeepingError, getDateCloseTimekeeping, getListTimekeepingError, leaderConfirm, leaderConfirmMultiple, leaderReject, sendMailTimekeepingError, setDateCloseTimekeeping, updateErrorTimekeepingInMonth, userNoteReasonTimekeepingError } from '@/services/lotus/timekeeping-errors';
import { PAGE_SIZE } from '@/utils/consts';
import { CheckCircleOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { Button, message, Modal, Table as AntdTable, Tooltip } from 'antd';
import { add, format } from 'date-fns';
import moment from 'moment';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FormattedMessage, useIntl, useModel } from 'umi';
import type { ResponseError } from 'umi-request';
import { convertDataSendMail, convertDataUpdate } from '../helper';
import styles from '../index.style.less';
import ConfirmForm from './ConfirmForm';
import BtnExportTimekeepingError from './ExportToExcel';
import SendMailForm from './SendMailForm';
import { configRequestColumns } from './TimekeepingErrorColumns';
import TimeLimit from './TimeLimit';
import UpdateTimeKeepingError from './UpdateTimeKeepingError';
import BtnExportTimekeeping from './ExportTimekeepingError';
import FilterBar from './FilerBar';
import { DATE_FORMAT_MONTH } from '@/utils/format';

const UserList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const intl = useIntl();
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const [currentRow, setCurrentRow] = useState<API.TimeKeepingErrorListItem>();
  const [typeApprove, setTypeApprove] = useState<String>('');
  const [updateModalVisible, handleUpdateModalVisible] = useState<boolean>(false);
  const [confirmModalVisible, handleConfirmModalVisible] = useState<boolean>(false);
  const [date, setDate] = useState(moment().format('YYYY-MM'));
  const [idTimekeepingError, setIdTimekeepingError] = useState<String | undefined>('');
  const [listTimekeepingError, setListTimekeepingError] = useState<API.TimekeepingErrorId[]>([]);
  const [mailFormVisible, handleMailFormVisible] = useState(false);
  const [currentMail, setCurrentMail] = useState<API.TimekeepingErrorEmail>();
  const [timeLimitVisible, handleTimeLimitVisible] = useState(false);
  const [departments, setDepartments] = useState<API.DepartmentList>();
  const [dateCloseTimekeepingError, setDateCloseTimekeepingError] = useState<Date>();
  const [dateCloseUpdateReasonTimekeeping, setDateCloseUpdateReasonTimekeeping] = useState<Date>();
  const [timeKeeping, setTimekeeping] = useState<API.TimeKeepingErrorListItem[]>([]);

  useEffect(() => {
    async function fetchDepartmentAPI() {
      const dataDepartments = await getListDepartment();
      setDepartments(dataDepartments)
    }
    fetchDepartmentAPI();

    async function fetchDateClose() {
      let dateClose = await getDateCloseTimekeeping();
      setDateCloseTimekeepingError(dateClose?.dateCloseTimekeeping)
      setDateCloseUpdateReasonTimekeeping(dateClose?.dateCloseUpdateReasonTimekeeping)
    }
    fetchDateClose();
  }, []);

  const showing = (rangeStart: number, rangeEnd: number, total: number) => {
    return intl.formatMessage(
      {
        id: 'pages.table.pagination',
        defaultMessage: 'Hiển thị {rangeStart} - {rangeEnd} trên {total} bản ghi'
      },
      {
        rangeStart: rangeStart, rangeEnd: rangeEnd, total: total
      }
    )
  }

  const handleUpdate = async (fields: API.TimeKeepingErrorListItem, id?: String) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật....' }));
    try {
      await userNoteReasonTimekeepingError(id, convertDataUpdate(fields));
      hide();
      message.success(intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Cập nhật thành công!' }));
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  const handleConfirmRejectFromApi = async (id?: String, payload?: API.TimeKeepingErrorListItem) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
    try {
      if (typeApprove === TimekeepingErrorStatus.CONFIRM && checkAccess?.confirmTimekeepingErrorManagement) {
        await leaderConfirm(id);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã chấp thuận!' }));
        if (actionRef.current) actionRef.current.reload();
        setValueFilter({...valueFilter});
        return true;
      }
      if (typeApprove === TimekeepingErrorStatus.REJECTED && checkAccess?.confirmTimekeepingErrorManagement) {
        await leaderReject(id,payload);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.rejectHandle', defaultMessage: 'Đã từ chối!' }));
        if (actionRef.current) actionRef.current.reload();
        setValueFilter({...valueFilter});
        return true;
      }
      if (typeApprove === MultipleTimeKeeping && checkAccess?.confirmTimekeepingErrorManagement && listTimekeepingError) {
        const multipleTimekeepingError : API.MultipleTimekeepingError = {
          listTimekeepingErrorId:listTimekeepingError
        }
        await leaderConfirmMultiple(multipleTimekeepingError);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã chấp thuận!' }));
        if (actionRef.current) actionRef.current.reload();
        setValueFilter({...valueFilter});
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

  const handleUpdateErrorTimekeepingInMonth = async () => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật....' }));
    try {
      await updateErrorTimekeepingInMonth(valueFilter?.time ?? '');
      hide();
      if (actionRef.current && actionRef.current.reloadAndRest) {
        actionRef?.current?.reloadAndRest();
      }
      message.success(intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Cập nhật thành công!' }));
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  const handleSendTimekeepingErrorEmail = async (data: API.TimekeepingErrorEmail) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.sendingEmail', defaultMessage: 'Đang gửi...' }));
    try {
      await sendMailTimekeepingError(convertDataSendMail(data));
      hide();
      message.success(intl.formatMessage({ id: 'component.message.sendEmailSuccess', defaultMessage: 'Email đã được gửi' }));
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  const handleTimeLimit = async (data: any) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.sendingEmail', defaultMessage: 'Đang gửi...' }));
    try {
      await setDateCloseTimekeeping(data);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.success', defaultMessage: 'Ngày đã được gửi' }));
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
      await deleteTimekeepingError(id);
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
      setValueFilter({...valueFilter});
      return true;
    } catch (e) {
      hide();
      const error = e as ResponseError<API.ResError>;
      const { data } = error;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  const handleDelete = (e: API.TimeKeepingErrorListItem) => {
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

  const isDisableActionUpdate = useMemo(()=>{
    
    if(dateCloseTimekeepingError){
      let endDate = new Date(dateCloseTimekeepingError);
      const startTime = endDate?.getTime();
      const endTime = add(endDate,{days:7}).getTime();
      const currentDate = new Date().getTime();
      return (currentDate >= startTime && currentDate <= endTime);
    }
    return false ;
  },[dateCloseTimekeepingError])

  const isDisableActionUpdateReason = useMemo(()=>{
    
    if(dateCloseUpdateReasonTimekeeping){
      let endDate = new Date(dateCloseUpdateReasonTimekeeping);
      const blockTime = endDate?.getTime();
      const currentDate = new Date().getTime();
      return (currentDate >= blockTime);
    }
    return false ;
  },[dateCloseUpdateReasonTimekeeping])

  const requestColumns = configRequestColumns({
    checkAccess,
    onUpdate: (e: API.TimeKeepingErrorListItem) => {
      handleUpdateModalVisible(true);
      var customRequest = e;
      setCurrentRow({ ...customRequest });
    },
    onConfirm: (e: API.TimeKeepingErrorListItem, type) => {
      setIdTimekeepingError(e.id);
      setTypeApprove(type);
      handleConfirmModalVisible(true);
    },
    onDelete:handleDelete,
    currentUser:initialState?.currentUser,
    departments: departments?.data,
    isDisableActionUpdate,
    isDisableActionUpdateReason
  })

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
      time: moment(new Date()).format(DATE_FORMAT_MONTH),
    };
  }, []);

  const [valueFilter, setValueFilter] = useState<API.TimekeepingErrorQueryParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.TimekeepingErrorQueryParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTable, setDataTable] = useState<API.TimeKeepingErrorListItem[]>();
  useEffect(() => {
    getListTimekeepingError(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTable(data?.data || []);
        setTimekeeping(data?.data || [])
      })
  }, [valueFilter]);

  return (
    <PageContainer>
      <FilterBar
        handleChangeFilter={handleChangeValueFilter}
        currentUser={initialState?.currentUser}
        departments={departments?.data || []}
        checkAccess={checkAccess}
      />
      <ProTable<API.TimeKeepingErrorListItem, API.TimekeepingErrorQueryParams>
        rowSelection={{
          getCheckboxProps: (record) => {
            const isHidden = ((record?.leaderConfirm === TimekeepingErrorStatus.PENDING && checkAccess?.confirmTimekeepingErrorManagement && record?.userId !== initialState?.currentUser?.id && !isDisableActionUpdate ));
            return ({
              disabled: (!isHidden),
              className: (!isHidden) ? styles.hiddenCheckbox : '',
            })
          },
          selections: [AntdTable.SELECTION_ALL, AntdTable.SELECTION_INVERT],
          onSelectAll: (selected: boolean, selectedRows: any[], changeRows: any[]) => {
            const listIds = selectedRows.filter(i => !!i?.id).map(item => ({ id: item.id }));
            setListTimekeepingError(listIds);
          },
          onSelect: (record, selected, selectedRows, nativeEvent) => {
            const listIds = selectedRows.filter(i => !!i?.id).map(item => ({ id: item.id }));
            setListTimekeepingError(listIds);
          },
        }}
        tableAlertOptionRender={false}
        tableAlertRender={false}
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          pageSize: PAGE_SIZE,
          showTotal: (total, range) => (
            <div>{showing(range[0], range[1], total)}</div>
          )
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
        onSubmit={params => { if (params?.time) setDate(params?.time) }}
        toolBarRender={() => [
          <div>{(checkAccess?.exportExcelTimekeepingError) && (
            <Button
              type="primary"
              key="primary"
              onClick={async () => {
                setCurrentMail({ date: valueFilter?.time });
                handleMailFormVisible(true)
              }}>
              <FormattedMessage id="pages.searchTable.timekeeping.sendEmail" defaultMessage="Send email" />
            </Button>)}
          </div>,
          <div>{(checkAccess?.exportExcelTimekeepingError) && (
            <BtnExportTimekeepingError date={valueFilter?.time ?? ''} text='Export' />
          )}
          </div>,
          <div>{(checkAccess?.exportExcelTimekeepingError) && (
            <Button
              type="primary"
              key="primary"
              onClick={async () => {
                handleTimeLimitVisible(true)
              }}>
              <FormattedMessage id="pages.searchTable.timekeeping.dateClose" defaultMessage="Chọn ngày chặn giải trình" />
            </Button>)}
          </div>,
          <div>{(checkAccess?.exportExcelTimekeepingError) && (
            <Button
              type="primary"
              key="primary"
              onClick={async () => { handleUpdateErrorTimekeepingInMonth() }}>
              <FormattedMessage id="pages.searchTable.timekeeping.updateErrorTimekeepingInMonth" defaultMessage="Update Error Timekeeping" />
            </Button>)}
          </div>,
          <div>
            {(checkAccess?.confirmTimekeepingErrorManagement) && (
              <Button
                type="primary"
                key="primary"
                onClick={() => {
                  if (listTimekeepingError && listTimekeepingError.length > 0) {
                    setTypeApprove(MultipleTimeKeeping);
                    handleConfirmModalVisible(true);
                  }
                }}
                disabled={!checkAccess.confirmTimekeepingErrorManagement}>
                <CheckCircleOutlined /> <FormattedMessage id="pages.searchTable.timekeeping.confirmMultiple" defaultMessage="Confirm" />
              </Button>)}
          </div>,
          <div> {(checkAccess?.exportExcelTimekeepingError) && (
            <Tooltip title={intl.formatMessage({
                id: 'pages.project.management.export',
                defaultMessage: 'Tải xuống bản excel'
              })}><div><BtnExportTimekeeping data={timeKeeping} /></div></Tooltip>)}
          </div>
        ]}
        columns={requestColumns}
        options={{
          density: false,
          reload: false,
        }}
        dataSource={dataTable}
      />
      <UpdateTimeKeepingError
        onSubmit={async (value, cb) => {
          if (currentRow && currentRow?.id) {
            const success = await handleUpdate(value, currentRow.id);
            if (success) {
              handleUpdateModalVisible(false);
              setCurrentRow(undefined);
              if (actionRef.current && actionRef.current.reload) {
                actionRef?.current?.reload();
              }
              if (typeof cb === 'function') cb();
            }
          }
        }}
        onCancel={() => {
          handleUpdateModalVisible(false);
          setCurrentRow(undefined);
          if (actionRef.current && actionRef.current.reload) {
            actionRef?.current?.reload();
          }
        }}
        modalVisible={updateModalVisible}
        values={currentRow}
      />
      <ConfirmForm
        onSubmit={async (value, cb) => {
          const success = await handleConfirmRejectFromApi(idTimekeepingError || '', value);
          if (success) {
            handleConfirmModalVisible(false);
            if (actionRef.current && actionRef.current.reload) {
              actionRef?.current?.reload();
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

      <SendMailForm
        onSubmit={async (value, cb) => {
          const success = await handleSendTimekeepingErrorEmail(value);
          if (success) {
            handleMailFormVisible(false);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') cb();
          }
        }}
        onCancel={() => {
          handleMailFormVisible(false);
          setCurrentMail(undefined);
        }}
        modalVisible={mailFormVisible}
        values={currentMail}
      />

      <TimeLimit
        onSubmit={async (value, cb) => {
          const success = await handleTimeLimit(value);
          if (success) {
            handleTimeLimitVisible(false);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') cb();
          }
        }}
        onCancel={() => {
          handleTimeLimitVisible(false);
        }}
        modalVisible={timeLimitVisible}
      />
    </PageContainer>
  );
};

export default UserList;