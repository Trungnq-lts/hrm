import access from '@/access';
import { ShowTotal } from '@/components/Common/TableShowTotal';
import { enumTime } from '@/consts/leave';
import { ReasonLeaveCodes } from '@/consts/reason';
import { MultipleRequest, requestStatus } from '@/consts/request';
import { ROUTES } from '@/consts/route';
import { getListDepartment } from '@/services/lotus/departments';
import { listProjectSelect } from '@/services/lotus/project';
import { listReasonRequest } from '@/services/lotus/reason';
import {
  addListLeave,
  addRequest,
  approveMultipleRequest,
  approveRequest,
  deleteRequest,
  meLeavesRequests,
  rejectRequest,
  reviewRequest,
  updateRequest
} from '@/services/lotus/request';
import { userIdAndName } from '@/services/lotus/user';
import { PAGE_SIZE } from '@/utils/consts';
import { CheckCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { Button, message, Modal, Table } from 'antd';
import moment from 'moment';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FormattedMessage, history, useIntl, useModel } from 'umi';
import type { ResponseError } from 'umi-request';
import { configColumns } from './columns';
import ApproveForm from './components/ApproveForm';
import type { FormValueType } from './components/CreateUpdateRequest';
import CreateUpdateRequest from './components/CreateUpdateRequest';
import BtnExport from './components/ExportToExcel';
import { convertDataCreate, convertDataUpdate } from './helper';
import styles from './leave.less';
import FilterBar from './components/FilterBar';

const UserList: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);

  /**
   * @en-US The pop-up window of the distribution update window
   * */
  const intl = useIntl();
  const [createApproveModalVisible, handleCreateApproveModalVisible] = useState<boolean>(false);
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const [date,setDate] = useState<string>(moment().format('YYYY-MM'));
  const [typeApprove, setTypeApprove] = useState<any>('');
  const [idRequest, setIdRequest] = useState<String | undefined>('');
  const [currentRow, setCurrentRow] = useState<API.RequestListItem>();
  const [listRequest, setListRequest] =useState<API.RequestID[]>([]);
  const [users, setUsers] = useState<API.UserIdAndName[]>([]);
  const [departmentSearch, setDepartmentSearch] = useState<API.Department[]>([]);
  const [projectsSearch, setProjectsSearch] = useState<API.ProjectListItem[]>([]);
  const [reasons, setReason] = useState<API.ReasonListItem[]>([]);
  const [dataLeaves, setDataLeaves] = useState<any[]>([])

  useEffect(() => {
    Promise.all([userIdAndName(),getListDepartment(),listProjectSelect(),listReasonRequest()]).then(data=>{
      const [dataUsers,dataDepartments,dataProjects,dataReasonRequest] = data;
      setUsers(dataUsers);
      setDepartmentSearch(dataDepartments?.data||[])
      setProjectsSearch(dataProjects?.data|| [])
      setReason(dataReasonRequest?.data?.filter(request=>ReasonLeaveCodes?.hasOwnProperty(`${request?.code}`))||[]);
    })
  }, []);

  /**
   * @en-US Add node
   * @param fields
   */
  const handleAdd = async (fields: FormValueType, id?: string) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.creating', defaultMessage: 'Đang tạo....', }));
    try {
      await addRequest(convertDataCreate(fields, id));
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
      await updateRequest(convertDataUpdate(fields), id);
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

  const handleApproveRejectFromApi = async (id?: String, note?: API.RequestListItem) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
    try {
      if (typeApprove === requestStatus.APPROVED) {
        await approveRequest(id, note);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã chấp thuận!' }));
        setValueFilter({...valueFilter});
        return true;
      }
      if (typeApprove === requestStatus.REVIEWED) {
        await approveRequest(id, note);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã chấp thuận!' }));
        setValueFilter({...valueFilter});
        return true;
      }
      if (typeApprove === requestStatus.REJECTED) {
        await rejectRequest(id, note);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.rejectHandle', defaultMessage: 'Đã chấp thuận!' }));
        setValueFilter({...valueFilter});
        return true;
      }
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg },{username:data?.data?.username ?? ''}));
      if (actionRef.current) actionRef.current.reload();
      return false;
    }
  };

  const handleReview = async (data?:API.RequestReview) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
        try{
          await reviewRequest(data);
          hide();
          message.success(intl.formatMessage({ id: 'component.message.reviewHandle', defaultMessage: 'Đã review!' }));
          if (actionRef.current) actionRef.current.reload();
          return true;
        }catch (error) {
          hide();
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
        setValueFilter({...valueFilter});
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

  const handleApproveBtnClicked = (e: API.RequestListItem, type: string) => {
    setIdRequest(e.id);
    setTypeApprove(type);
    handleCreateApproveModalVisible(true);
  }

  const handleApproveMultiple = async (data?:API.RequestReview) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
        try{
          debugger;
          await approveMultipleRequest(data);
          hide();
          message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã approve!' }));
          setValueFilter({...valueFilter});
          return true;
        }catch (error) {
          hide();
          message.error(intl.formatMessage({ id: 'component.message.approveRejectHanleError', defaultMessage: 'Xử lý lỗi. Thử lại!' }));
          const e = error as ResponseError<API.ResError>;
          const { data } = e;
          message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg },{username:data?.data?.username ?? ''}));
          setValueFilter({...valueFilter});
          return false;
        }
    };

  const columns = configColumns({
    onApprove: handleApproveBtnClicked,
    onUpdate: async (e: API.RequestListItem) => {
      handleCreateUpdateModalVisible(true);
      let customRequest = e;
      customRequest.dateRange = [customRequest?.startAt, customRequest?.endAt];
      customRequest.userId = customRequest.user?.username;
      if (customRequest?.files && customRequest?.files.length > 0) {
        customRequest.files = customRequest?.files.map((url: string) => {
          return typeof (url) === 'string' ? ({ url }) : (url);
        });
      } else {
        customRequest.files = null;
      }
      setCurrentRow({ ...customRequest });
    },
    onReview: (e,type) => {
      setIdRequest(e.id);
      setTypeApprove(type);
      handleCreateApproveModalVisible(true);
    },
    onDelete: handleDelete,
    listRequest,
    checkAccess,
    users,
    dataDepartmentSearch: departmentSearch,
    dataProjectsSearch: projectsSearch,
    currentUser: initialState?.currentUser,
    reasons: reasons,
  });
  
  const [selectedFile, setSelectedFile] = useState<any>();
  const [showInputExcel, setShowInputExcel] = useState(false);
  const onFileChange = (event: any) => {
    // Update the state
    setSelectedFile(event.target.files[0]);
  };
  const onFileUpload = async () => {
    if (!selectedFile) {
      message.error(intl.formatMessage({ id: 'component.message.noFile', defaultMessage: 'Chưa có tệp nào.' }));
      return false;
    }
    // Create an object of formData
    const formData = new FormData();

    // Update the formData object
    formData.append('file', selectedFile);

    // Details of the uploaded file

    // Request made to the backend api
    // Send formData object
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật...' }));
    try {
      await addListLeave(formData);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' }));
      return true;
    } catch (error) {
      console.log('error', error);
      hide();
      message.error(intl.formatMessage({ id: 'component.message.updatedError', defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!' }));
      return false;
    }
  };

  const checkSpecialLeave = (reason: any) => {
    return typeof reason === 'string' && [
      ReasonLeaveCodes.SICK_LEAVE,
      ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE,
      ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE,
      ReasonLeaveCodes.MATERNITY_LEAVE].includes(reason)
  };

  const textInputExcel = {
    id: 'pages.import.excel.button.text.leave',
    defaultMessage: 'Ấn vào đây để nhập danh sách member từ file excel của bạn.'
  }

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
      status: checkAccess?.approveLeaveRequestSpecialOrOt ? requestStatus.PENDING : '',
    };
  }, []);

  const [valueFilter, setValueFilter] = useState<API.RequestQueryParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.RequestQueryParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };
  const [dataTable, setDataTable] = useState<API.RequestListItem[]>();
  useEffect(() => {
    meLeavesRequests(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTable(data?.data || []);
        setDataLeaves(data?.data || [])
      })
  }, [valueFilter]);

  return (
    <PageContainer>
      {/*imput upload file excel */}
      {checkAccess.importExcel && (
        <div style={{ paddingBottom: '10px', cursor: 'pointer' }}>
          <div style={{ display: 'flex' }}>
            <h3 onClick={() => setShowInputExcel(!showInputExcel)}>
              {intl.formatMessage(textInputExcel)}
            </h3>
          </div>
          {showInputExcel && (
            <div>
              <input type="file" onChange={event => onFileChange(event)} style={{ width: 200 }} />
              <button className={styles.buttonImportExcel} onClick={() => onFileUpload()}>
                Upload!
              </button>
            </div>
          )}
        </div>
      )}
      <FilterBar
        handleChangeFilter={handleChangeValueFilter}
        checkAccess={checkAccess}
        dataDepartmentSearch={departmentSearch}
        dataProjectsSearch={projectsSearch}
        users={users}
        reasons={reasons}
      />
      <ProTable<API.RequestListItem, API.RequestQueryParams>
        rowSelection={{
          getCheckboxProps: (record) => {
            const isHidden = ((record?.status === requestStatus.REVIEWED || record?.status === requestStatus.PENDING) 
            && ((checkAccess.approveRejectLeaveRequestNormal && !checkSpecialLeave(record?.reason?.code))||(checkAccess.approveLeaveRequestSpecialOrOt && checkSpecialLeave(record?.reason?.code)))
            && record?.user?.id !== initialState?.currentUser?.id
            );
            return ({
              disabled: (!isHidden),
              className: (!isHidden) ? styles.hiddenCheckbox : '',
            })
          },
          selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
          onSelectAll: (selected: boolean, selectedRows: any[], changeRows: any[]) => {
            const listIds = selectedRows.filter(i => !!i?.id).map(item => ({id: item.id}));
            setListRequest(listIds);
          },
          onSelect: (record, selected, selectedRows, nativeEvent) => {
            const listIds = selectedRows.filter(i => !!i?.id).map(item => ({id: item.id}));
            setListRequest(listIds);
          }
        }}
        tableAlertOptionRender={false}
        tableAlertRender={false}
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          showSizeChanger: true,
          showQuickJumper: true,
          pageSize: PAGE_SIZE,
          showTotal:(total,range)=><ShowTotal total={total} range={range}/>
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
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              handleCreateUpdateModalVisible(true);
            }}
            disabled={!checkAccess.createRequest}
          >
            <PlusOutlined /> <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
          </Button>,
          <div>
            {(checkAccess.reviewRequest  && !checkAccess.approveLeaveRequestSpecialOrOt) && (
            <Button
              type="primary"
              key="primary"
              onClick={(request) => {
                if(listRequest && listRequest.length > 0) {
                  setTypeApprove(MultipleRequest);
                  handleCreateApproveModalVisible(true);
                }
              }}
              disabled={!checkAccess.reviewRequest}>
              <CheckCircleOutlined /> <FormattedMessage id="pages.searchTable.leaveForm.button.approve" defaultMessage="Approve" />
            </Button> )}
          </div>,
          <div>
          {checkAccess.approveLeaveRequestSpecialOrOt && (
           <Button
           type="primary"
           key="primary"
           onClick={() => {
             if(listRequest && listRequest.length > 0) {
               setTypeApprove(MultipleRequest);
               handleCreateApproveModalVisible(true);
            }
          }}
           disabled={!checkAccess.reviewRequest}>
               <CheckCircleOutlined /> <FormattedMessage id="pages.searchTable.approveMultiple" defaultMessage="Approve" />
           </Button>)}
         </div>,
         <div>
            {checkAccess.approveRejectLeaveRequestNormal && (
              <BtnExport data={dataLeaves} department={[]} />
            )}
         </div>
        ]}
        onSubmit={params=>{if(params.startAt)setDate(params.startAt+'')}}
        columns={columns}
        beforeSearchSubmit={(params) => { 
          if (params.state === enumTime.Month.toLocaleLowerCase()) {
            params.startAt = params.startAt?.toString();
          } else {
            params.startAt = params.startAt?.split('-')[0].toString();
          }
          return params
        }}
        options={{
          reload: false,
          density: false
        }}
        dataSource={dataTable}
      />
      <CreateUpdateRequest
        onSubmit={async (value, cb) => {
          console.log(value); 
          if (!currentRow || !currentRow?.id) {
            const success = await handleAdd(value, initialState?.currentUser?.id);
            if (success) {
              handleCreateUpdateModalVisible(false);
              history.push(ROUTES.REQUEST_LEAVE_LIST);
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
            history.push(ROUTES.REQUEST_LEAVE_LIST);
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
        reasonLeave={reasons}
        listProjects={projectsSearch}
      />

      <ApproveForm
        onSubmit={async (value, cb) => {
          const valueApproveReject: API.RequestListItem = {
            ...value,
            conformerId: initialState?.currentUser?.id,
          };
          if (typeApprove === requestStatus.APPROVED) {
            const success = await handleApproveRejectFromApi(idRequest || '', valueApproveReject);
            if (success) {
              handleCreateApproveModalVisible(false);
              history.push(ROUTES.REQUEST_LEAVE_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
          }

          if (typeApprove === requestStatus.REJECTED) {
            const success = await handleApproveReject(idRequest, valueApproveReject);
            if (success) {
              handleCreateApproveModalVisible(false);
              history.push(ROUTES.REQUEST_LEAVE_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
          }
          if(typeApprove === requestStatus.REVIEWED) {
            const success = await handleApproveRejectFromApi(idRequest || '', valueApproveReject);
            if (success) {
              handleCreateApproveModalVisible(false);
              history.push(ROUTES.REQUEST_LEAVE_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
          }

          if(typeApprove === MultipleRequest && listRequest) {
            const requests : API.RequestReview = {
              note:'',
              listRequestId: listRequest
            }
            const success = await handleApproveMultiple(requests);
            if(success) {
              handleCreateApproveModalVisible(false);
              history.push(ROUTES.REQUEST_LEAVE_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') cb();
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

export default UserList;
