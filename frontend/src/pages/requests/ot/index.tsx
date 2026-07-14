import { CheckCircleOutlined,PlusOutlined } from '@ant-design/icons';
import { Button, message, Modal, Typography, Table as AntdTable } from 'antd';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useIntl, FormattedMessage, useModel, history } from 'umi';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { FormValueType } from './components/CreateUpdateRequest';
import { configColumns } from './columns';
import access from '@/access';
import { BackTop } from 'antd';
import { PAGE_SIZE } from '@/utils/consts';
import CreateUpdateRequest from './components/CreateUpdateRequest';
import ApproveForm from './components/ApproveForm';
import PmCreateRequest from './components/PmCreateRequest';
import {
  addRequest,
  approveRequest,
  meOtsRequests,
  rejectRequest,
  updateRequest,
  pmAddOTRequest,
  addListOT,
  reviewRequest,
  approveMultipleRequest,
  updateOTDay,
} from '@/services/lotus/request';
import { convertDataCreate, convertDataUpdate, convertDataPmCreate } from './helper';
import { MultipleRequest, requestStatus } from '@/consts/request';
import type { ResponseError } from 'umi-request';
import { listReasonRequest } from '@/services/lotus/reason';
import styles from './leave.less';
import moment from 'moment';
import { getCurrentTimekeeping } from '@/services/lotus/timekeeping';
import Table from '@ant-design/pro-table/lib/Table';
import BtnExport from './components/ExportToExcel';
import { ROUTES } from '@/consts/route';
import { listProject } from '@/services/lotus/project';
import PagingTotal from '@/pages/users/components/PagingTotal';
import { userIdAndName } from '@/services/lotus/user';
import FilterBar from './components/FilterBar';

const { Text } = Typography;
const UserList: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);

  /**
   * @en-US The pop-up window of the distribution update window
   * */
  const intl = useIntl();
  const [createApproveModalVisible, handleCreateApproveModalVisible] = useState<boolean>(false);
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const [pmCreateModalVisible, handlePmCreateModalVisible] = useState<boolean>(false);
  const [date,setDate] = useState(moment().format('YYYY-MM'));
  const [users, setUsers] = useState<API.UserIdAndName[]>([]);
  const actionRef = useRef<ActionType>();
  const [typeApprove, setTypeApprove] = useState<String>('');
  const [idRequest, setIdRequest] = useState<String | undefined>('');
  const [projectsSearch, setProjectsSearch] = useState<API.ProjectList>({});
  const [currentRow, setCurrentRow] = useState<API.RequestListItem>();
  const [listRequest, setListRequest] = useState<API.RequestID[]>([]);
  const [timeKeepings,setTimeKeepings] = useState<API.TimeKeepingList>();
  const [reasons, setReason] = useState<API.ReasonList>({});
  const [dataOts, setDataOts] = useState<any>([]);

  useEffect(() => {
    async function fetchDepartmentAPI() {
      const dataTimekeeping = await getCurrentTimekeeping();
      const dataProjectsSearch = await listProject()
      const dataUsers = await userIdAndName();
      const dataReason = await listReasonRequest();
      setProjectsSearch(dataProjectsSearch)
      setTimeKeepings(dataTimekeeping);
      setReason(dataReason);
      setUsers(dataUsers);
    }
    fetchDepartmentAPI();
  }, []);
  /**
   * @en-US Add node
   * @param fields
   */

  

  const handleAdd = async (fields: FormValueType, id?: String) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....'
      })
    );
    try {
      await addRequest(convertDataCreate(fields, id));
      hide();
      message.success(
        intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' })
      );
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
  const handlePmAddOT = async (fields: FormValueType, id?: String) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.creating', defaultMessage: 'Đang tạo....' }));
    try {
      await pmAddOTRequest(convertDataPmCreate(fields));
      hide();
      message.success(
        intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' }));
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(
        intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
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
        if (actionRef.current) actionRef.current.reload();
        setValueFilter({...valueFilter});
        return true;
      }
      if (typeApprove === requestStatus.REVIEWED) {
        await approveRequest(id, note);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã chấp thuận!' }));
        if (actionRef.current) actionRef.current.reload();
        setValueFilter({...valueFilter});
        return true;
      }
      if (typeApprove === requestStatus.REJECTED) {
        await rejectRequest(id, note);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.rejectHandle', defaultMessage: 'Đã từ chối!' }));
        if (actionRef.current) actionRef.current.reload();
        setValueFilter({...valueFilter});
        return true;
      }
      if (typeApprove === requestStatus.REQUEST_OT) {
        await updateOTDay(id , note);
        hide();
        message.success(intl.formatMessage({ id: 'component.message.requestOT', defaultMessage: 'Đã đề nghị' }));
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

  const handleApproveReject = (id?: String, data?: API.RequestListItem) => {
    Modal.confirm({
      title: intl.formatMessage({ id: 'pages.request.createForm.confirmModal', defaultMessage: 'Bạn có chắc không' }),
      async onOk() {
        await handleApproveRejectFromApi(id || '', data);
      },
      onCancel() { },
    });
    return true;
  };

    const handleApproveMultiple = async (data?:API.RequestReview) => {
      const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
          try{
            await approveMultipleRequest(data);
            hide();
            message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã approve!' }));
            if (actionRef.current) actionRef.current.reload();
            setValueFilter({...valueFilter});
            return true;
          }catch (error) {
            hide();
            message.error(intl.formatMessage({ id: 'component.message.approveRejectHanleError', defaultMessage: 'Xử lý lỗi. Thử lại!' }));
            const e = error as ResponseError<API.ResError>;
            const { data } = e;
            message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
            if (actionRef.current) actionRef.current.reload();
            return false;
          }
      };
    const  isSameDay = (dateLeft: Date, dateRight: Date) => {
        return (dateLeft.getFullYear() === dateRight.getFullYear()
          && dateLeft.getMonth() === dateRight.getMonth()
          && dateLeft.getDate() === dateRight.getDate())
      }

  const columns = configColumns({
    onApprove: (e: API.RequestListItem, type) => {
      setIdRequest(e.id);
      setTypeApprove(type);
      handleCreateApproveModalVisible(true);
    },
    onUpdate: (e: API.RequestListItem) => {
      handleCreateUpdateModalVisible(true);
      var customRequest = e;
      customRequest.dateRange = [customRequest?.startAt, customRequest?.endAt];
      customRequest.userId = customRequest?.user?.username;
      customRequest.review = customRequest?.status === requestStatus.PENDING ? false : true;
      setCurrentRow({ ...customRequest });
    },
    onInfo:(e: API.RequestListItem) => {
      handleCreateUpdateModalVisible(true);
      var getDataTimeKeeping = timeKeepings?.data;
      var customRequest = e;
      let rangeCheckIn:any;
      let rangeCheckOut :any;
      let isAlert = true;
      const userTimeKeeping  = getDataTimeKeeping?.filter(v => v?.userId === customRequest?.userId)
      if(userTimeKeeping){
        userTimeKeeping.forEach(timeKeeping => {
          const dateKeeping = (timeKeeping?.inAt) ? timeKeeping.inAt : timeKeeping.outAt;
          const isHasKeeping = (dateKeeping && customRequest?.startAt && (isSameDay(new Date(dateKeeping),new Date(customRequest?.startAt))));
          if(isHasKeeping){
            const checkIn = (timeKeeping?.inAt) ? timeKeeping?.inAt : '';
            const checkOut = (timeKeeping?.outAt) ? timeKeeping?.outAt : '';
            rangeCheckIn = checkIn;
            rangeCheckOut = checkOut;
          }
        })
      }
      if(rangeCheckIn && rangeCheckOut && customRequest?.startAt && customRequest?.endAt && 
        new Date(rangeCheckIn).getTime() <= new Date(customRequest.startAt).getTime() &&
        new Date(rangeCheckOut).getTime() >= new Date(customRequest.endAt).getTime()){
          isAlert = false;
      }
      customRequest.alertTimeKeeping = isAlert;
      customRequest.keepingRange = [rangeCheckIn,rangeCheckOut];
      customRequest.dateRange = [customRequest?.startAt, customRequest?.endAt];
      customRequest.userId = customRequest?.user?.username;
      customRequest.review = customRequest?.status === requestStatus.PENDING ? false : true;
      setCurrentRow({ ...customRequest });
    },
    onReview: (e,type) => {
      setIdRequest(e.id);
      setTypeApprove(type);
      handleCreateApproveModalVisible(true);
    },
    listRequest,
    checkAccess,
    users,
    fetchProjects: projectsSearch,
    currentUser: initialState?.currentUser,
    reasons: reasons?.data,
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
      await addListOT(formData);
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
  const textInputExcel = {
    id: 'pages.import.excel.button.text.ot',
    defaultMessage: 'Ấn vào đây để nhập danh sách member từ file excel của bạn.',
  }

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
      status: checkAccess.approveLeaveRequestSpecialOrOt ? requestStatus.REVIEWED : '',
    };
  }, []);

  const [valueFilter, setValueFilter] = useState<API.RequestQueryParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.RequestQueryParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };
  const [dataTable, setDataTable] = useState<API.RequestListItem[]>();
  useEffect(() => {
    meOtsRequests(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTable(data?.data || []);
        setDataOts(data?.data || [])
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
        fetchProjects={projectsSearch}
        users={users}
        reasons={reasons?.data || []}
      />
      <ProTable<API.RequestListItem, API.RequestQueryParams>
        rowSelection={{
          getCheckboxProps: (record) => {
            const isHidden = ((((record.status && [requestStatus.REVIEWED,requestStatus.PENDING].includes(record.status)) && checkAccess.approveLeaveRequestSpecialOrOt)
            || (record?.status === requestStatus.PENDING && checkAccess.reviewRequest)) 
            && record?.user?.id !== initialState?.currentUser?.id);
            return ({
              disabled: (!isHidden),
              className: (!isHidden) ? styles.hiddenCheckbox : '',
            })
          },
          selections: [AntdTable.SELECTION_ALL, AntdTable.SELECTION_INVERT],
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
          showTotal: (total, [rangeStart, rangeEnd]) => <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />,
        }}
        options={{
          reload: false,
          density: false
        }}
        rowKey="id"
        form={{
          ignoreRules: false,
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
            onClick={() => {
              checkAccess?.getProjectRequests
                ? handlePmCreateModalVisible(true)
                : handleCreateUpdateModalVisible(true);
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
            onClick={() => {
              if(listRequest && listRequest.length > 0) {
                setTypeApprove(MultipleRequest);
                handleCreateApproveModalVisible(true);
             }
           }}
            disabled={!checkAccess.reviewRequest}>
                <CheckCircleOutlined /> <FormattedMessage id="pages.searchTable.review" defaultMessage="Review" />
            </Button>)}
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
              <BtnExport data={dataOts} />
            )}
         </div>
        ]}
        onSubmit={params => { if (params.startAt) setDate(params.startAt + '') }}
        columns={columns}
        summary={pageData => {
          let totalDay = 0;
          let totalHouse = 0;
  
          pageData.forEach(({ days, hours }) => {
            totalDay += days?days : 0;
            totalHouse += hours?hours :0;
          });
  
          return (
            <>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={7}>Total</Table.Summary.Cell>
                <Table.Summary.Cell index={7}>
                  <Text type="danger">{parseFloat(totalHouse?.toFixed(4))}</Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={8}>
                  <Text type="danger">{parseFloat(totalDay?.toFixed(4))}</Text>
                </Table.Summary.Cell>
              </Table.Summary.Row>
              
            </>
          );
        }}
        dataSource={dataTable}
      />
      <CreateUpdateRequest
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAdd(value, initialState?.currentUser?.id);
            if (success) {
              handleCreateUpdateModalVisible(false);
              history.push(ROUTES.REQUEST_OT_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') cb();
            }
            return;
          }

          const success = await handleUpdate(value, currentRow.id);
          if (success) {
            handleCreateUpdateModalVisible(false);
            setCurrentRow(undefined);
            history.push(ROUTES.REQUEST_OT_LIST);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') cb();
          }
        }}
        onCancel={() => {
          handleCreateUpdateModalVisible(false);
          setCurrentRow(undefined);
          if (actionRef.current && actionRef.current.reload) {
            actionRef?.current?.reload();
          }
        }}
        modalVisible={createUpdateModalVisible}
        values={currentRow}
      />
      <PmCreateRequest
        onSubmit={async (value, cb) => {
          const success = await handlePmAddOT(value);
          if (success) {
            handlePmCreateModalVisible(false);
            history.push(ROUTES.REQUEST_OT_LIST);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') cb();
          }
          return;
        }}
        onCancel={() => { handlePmCreateModalVisible(false) }}
        modalVisible={pmCreateModalVisible}
        values={currentRow}
      />
      <ApproveForm
        onSubmit={async (value, cb) => {
          const valueApproveReject: API.RequestListItem = { ...value, conformerId: initialState?.currentUser?.id };
          if (typeApprove === requestStatus.APPROVED) {
            const success = await handleApproveRejectFromApi(idRequest || '', valueApproveReject);
            if (success) {
              handleCreateApproveModalVisible(false);
              history.push(ROUTES.REQUEST_OT_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') cb();
            }
          }

          if (typeApprove === requestStatus.REJECTED) {
            const success = await handleApproveReject(idRequest, valueApproveReject);
            if (success) {
              handleCreateApproveModalVisible(false);
              history.push(ROUTES.REQUEST_OT_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') cb();
            }
          }
          if (typeApprove === requestStatus.REQUEST_OT) {
            const success =  handleApproveReject(idRequest, valueApproveReject);
            if (success) {
              handleCreateApproveModalVisible(false);
              history.push(ROUTES.REQUEST_OT_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') cb();
            }
          }
          if (typeApprove === requestStatus.REVIEWED) {
            const success = await handleApproveRejectFromApi(idRequest || '', valueApproveReject);
            if (success) {
              handleCreateApproveModalVisible(false);
              history.push(ROUTES.REQUEST_OT_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') cb();
            }
          }
          if(typeApprove === MultipleRequest && listRequest) {
            const requests : API.RequestReview = {
              note:'',
              listRequestId:listRequest
            }
            const success = await handleApproveMultiple(requests);
            if(success) {
              handleCreateApproveModalVisible(false);
              history.push(ROUTES.REQUEST_OT_LIST);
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
      <BackTop visibilityHeight={100} style={{right: 24}}/>
    </PageContainer>
  );
};

export default UserList;
