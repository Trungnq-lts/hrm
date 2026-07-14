import access from '@/access';
import { ROUTES } from '@/consts/route';
import { AccountAdmin, TypeBackup } from '@/consts/user';
import { listContractSelect } from '@/services/lotus/contracts';
import { userIdAndName } from '@/services/lotus/cv';
import { listDepartment } from '@/services/lotus/departments';
import {
  addUser, alertUserContract, banUnBanUser, resetAllUserOffDay, resetOffDay, resetPassword, updateUser, userOffTodays, users
} from '@/services/lotus/user';
import { PAGE_SIZE } from '@/utils/consts';
import {
  FileSyncOutlined,
  PlusOutlined,
  SyncOutlined,
  VerticalAlignTopOutlined
} from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { Button, Col, DatePicker, Form, message, Modal, Row, Tooltip } from 'antd';
import moment from 'moment';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FormattedMessage, history, useIntl, useModel } from 'umi';
import type { ResponseError } from 'umi-request';
import { configColumns } from './columns';
import BackupOffDay from './components/BackupOffDayForm';
import BtnExportHeadCount from './components/BtnExportHeadCount';
import type { FormValueType } from './components/CreateUpdateForm';
import CreateUpdateForm from './components/CreateUpdateForm';
import ExportListUserBtn from './components/ExportListUserBtn';
import BtnExportContract from './components/ExportToExcel';
import ModalShowListError from './components/ModalShowListError';
import PagingTotal from './components/PagingTotal';
import ReserveOffDay from './components/ReserveOffDayForm';
import UploadFileForm from './components/UploadFileForm';
import UploadFileUser from './components/UploadFileUser';
import { convertDataCreate, convertDataUpdate } from './helper';
import stylesIndex from './index.styles.less';
import WarningUserInfo from './components/WarningUserInfo';
import FilterBar from './components/Filterbar';
import { getRoles } from '@/services/lotus/role';
import { forEach } from 'lodash';
import ProForm, { ProFormText } from '@ant-design/pro-form';
import locale from 'antd/lib/date-picker/locale/en_US';

const UserList: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const [department, setDepartment] = useState<API.DepartmentList>();
  const [departmentSearch, setDepartmentSearch] = useState<API.DepartmentList>();
  const [contract, setContract] = useState<API.ContractList>();
  const [listUserOffTodays, setUserOffTodays] = useState<{ id: string, username: string, reasonTitle: string }[]>();
  const [listAlert, setListAlert] = useState<String[]>([]);
  const [backupOffDayModalVisible, handleBackupOffDayModalVisible] = useState<boolean>(false);
  const [reserveOffDayModalVisible, handleReserveOffDayModalVisible] = useState<boolean>(false);
  const [typeBackup, setTypeBackup] = useState<String>('');
  const [listUser, setListUser] = useState<any>([]);
  const [dataUser, setDataUser] = useState<API.UserListItem[]>([]);
  const [roles, setRoles] = useState<{ label: string; value: number, disc: string[] }[]>([]);
  const [form] = Form.useForm();

  useEffect(() => {
    async function fetchDepartmentAPI() {
      const dataDepartmentSearch = await listDepartment();
      const dataDepartmentShowTable = await listDepartment();
      const dataContract = await listContractSelect();
      const dataUserOffTodays = await userOffTodays();
      const listAlert = await alertUserContract();
      const listUser = await userIdAndName();
      setDepartmentSearch(dataDepartmentSearch);
      setDepartment(dataDepartmentShowTable);
      setContract(dataContract);
      setUserOffTodays(dataUserOffTodays);
      setListAlert(listAlert);
      setListUser(listUser);
    }
    fetchDepartmentAPI();
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      const res = await getRoles();
      res.sort((a, b) => a.permissions.length - b.permissions.length);
      const admin = res[0];
      res.shift()
      res.push(admin);
      if (res && res.length > 0) {
        const rs = [];
        for (const r of res) {
          rs.push({ label: r?.name || '', value: r.id || 0, disc: r?.permissions });
        }
        setRoles(rs);
      }
    } catch (e) { }
  };

  const fetchDepartment = () => {
    const rs: any = [];
    const data = department?.data;
    if (data && data.length > 0)
      for (const r of data) {
        rs.push({ label: r?.name || '', value: r?.id || '', companyName: r?.company?.name });
      }
    return rs;
  };

  const fetchContract = () => {
    let rs: any = [];
    const data = contract?.data;
    if (data && data.length > 0)
      for (const r of data) {
        rs.push({ label: r?.name || '', value: r?.id || '', code: r?.code || '' });
      }
    return rs;
  };

  const fetchUserOffToday = () => {
    let rs: any = [];
    if (listUserOffTodays && listUserOffTodays.length > 0) {
      rs = listUserOffTodays;
    }
    return rs;
  };

  const fetchUserName = () => {
    let rs: any = [];
    if (listUser && listUser.length > 0) {
      listUser.forEach((user: API.UserListItem) => {
        rs.push({ lable: user.username || '', value: user.username || '' });
      })
    }
    return rs
  }

  /**
   * @en-US The pop-up window of the distribution update window
   * */
  const intl = useIntl();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const [uploadFileForm, setUploadFileForm] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const [currentRow, setCurrentRow] = useState<API.UserListItem>();
  const [uploadFileUser, setUploadFileUser] = useState<boolean>(false);

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
    };
  }, []);
  const [valueFilter, setValueFilter] = useState<API.UserQueryParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.UserAllocationParam) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTable, setDataTable] = useState<API.UserListItem[]>([]);
  useEffect(() => {
    users(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTable(data.data || []);
        setDataUser(data.data || []);
      })
  }, [valueFilter]);
  /**
   * @en-US Add node
   * @param fields
   */
  const handleAdd = async (fields: FormValueType) => {
    let rs: any = '';

    const hide = message.loading(
      intl.formatMessage({ id: 'component.message.creating', defaultMessage: 'Đang tạo....' }),
    );
    try {
      rs = await addUser(convertDataCreate(fields));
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
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  /**
   * @en-US Update node
   *
   * @param fields
   */
  const handleUpdate = async (id: string, fields: FormValueType) => {
    const hide = message.loading(
      intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang tạo....' }),
    );
    try {
      await updateUser(id, convertDataUpdate(fields));
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.updated',
          defaultMessage: 'Đã cập nhật thành công.',
        }),
      );
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  /**
   * @en-US Update node
   *
   * @param fields
   */
  const handleBanFromApi = async (id: string, checked: boolean, banAt: string, note: string) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.baning', defaultMessage: 'Đang khóa ...' }));
    try {
      await banUnBanUser(id, checked, banAt, note);
      hide();
      const textConfirm = checked
        ? { id: 'component.message.unBaned', default: 'Đã mở khóa thành công!' }
        : { id: 'component.message.baned', default: 'Đã khóa thành công!' };
      message.success(intl.formatMessage(textConfirm));
      setValueFilter({...valueFilter})
      return true;
    } catch (error) {
      hide();
      message.error(
        intl.formatMessage({ id: 'component.message.banError', defaultMessage: 'Khóa lỗi!' }),
      );
      if (actionRef.current) actionRef.current.reload();
      return false;
    }
  };
  const handleBan = (e: API.UserListItem, checked: boolean) => {
    e.banAt = moment().format();
    const ModalContent = () => {
      return (
        <>
          {!checked && <ProForm
                name="customerForm"
                submitter={false}
                autoFocusFirstInput
                form={form}
                onValuesChange={(v)=>{
                  if (v.banReason.length > 255){
                    message.error(
                      intl.formatMessage({
                        id: 'component.message.banError.maxCharacter',
                        defaultMessage: 'Độ dài lý do không quá 255 kí tự!',
                      }),
                    );
                    return;
                  }
                  e.note = v.banReason
                }}>
            <p style={{ fontStyle: 'italic' }}>
              <strong style={{ fontWeight: 500 }}>{intl.formatMessage({ id: 'pages.user.manager.note', defaultMessage: '' })}: </strong>
              <span >{intl.formatMessage({ id: 'pages.user.manager.noteContent', defaultMessage: '' })}</span>
            </p>
            <div> {intl.formatMessage({ id: 'pages.user.manager.labelBanAt', defaultMessage: '' })}:</div>
            <DatePicker
              locale={locale}
              style={{ minWidth: 150, marginTop: 5 }}
              defaultValue={moment()}
              placeholder='Chọn ngày khóa'
              onChange={(value) => e.banAt = value?.format()} />
            <div>{intl.formatMessage({ id: 'pages.user.manager.labelNote', defaultMessage: '' })}:</div>
            <ProFormText
              placeholder=''
              name='banReason'
              required= {true}
            ></ProFormText>
          </ProForm>
          }
        </>
      )
    }
    const textConfirm = checked
      ? { id: 'pages.searchTable.confirmUnBan', default: '' }
      : { id: 'pages.searchTable.confirmBan', default: '' };
    Modal.confirm({
      content: <ModalContent />,
      title: intl.formatMessage(textConfirm, { name: e?.username || '' }),
      onOk(close) {
        e.note = e.note || "";
        if (!checked && e.note.length < 1) {
          message.error(
            intl.formatMessage({
              id: 'component.message.banError.require',
              defaultMessage: 'Bạn chưa nhập vào lí do nghỉ việc!',
            }),
          );
        } else {
          close();
          handleBanFromApi(e?.id || '', checked, e?.banAt || '', e?.note || '');
          e.note = '';
          form.resetFields();
        }
      },
      onCancel() { },
    });
  };

  const handleResetFromApi = async (id: string) => {
    const hide = message.loading(
      intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật...' }),
    );
    try {
      await resetPassword(id);
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.updated',
          defaultMessage: 'Đã cập nhật thành công!',
        }),
      );
      setValueFilter({...valueFilter})
      return true;
    } catch (error) {
      hide();
      message.error(
        intl.formatMessage({
          id: 'component.message.updatedError',
          defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!',
        }),
      );
      if (actionRef.current) actionRef.current.reload();
      return false;
    }
  };

  const handleReset = (e: API.UserListItem) => {
    const textConfirm = {
      id: 'pages.searchTable.confirmReset',
      default:
        'Password của tài khoản về dạng " tên đăng nhập + @123 ". Bạn có chắc với hành động này?',
    };
    Modal.confirm({
      title: intl.formatMessage(textConfirm, {
        name: e?.username || '',
      }),
      onOk() {
        handleResetFromApi(e?.id || '');
      },
      onCancel() { },
    });
  };

  const handleResetOffDay = (e: API.UserListItem) => {
    const textConfirm = {
      id: 'pages.searchTable.confirmResetOffDay',
      default: 'Số ngày nghỉ phép và nghỉ bù ot sẽ được đặt về 0. Bạn có chắc với hành động này?',
    };
    Modal.confirm({
      title: intl.formatMessage(textConfirm),
      onOk() {
        handleResetOffDayFromApi(e?.id || '');
      },
      onCancel() { },
    });
  };

  const handleResetOffDayFromApi = async (id: string) => {
    const hide = message.loading(
      intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật...' }),
    );
    try {
      await resetOffDay(id);
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.updated',
          defaultMessage: 'Đã cập nhật thành công!',
        }),
      );
      setValueFilter({...valueFilter})
      return true;
    } catch (error) {
      hide();
      message.error(
        intl.formatMessage({
          id: 'component.message.updatedError',
          defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!',
        }),
      );
      if (actionRef.current) actionRef.current.reload();
      return false;
    }
  };

  const handleResetAllUserOffDay = () => {
    const textConfirm = {
      id: 'pages.searchTable.confirmResetAllUserOffDay',
      default: 'Số ngày nghỉ phép và nghỉ bù ot sẽ được đặt về 0. Bạn có chắc với hành động này?',
    };
    Modal.confirm({
      title: intl.formatMessage(textConfirm),
      onOk() {
        handleResetAllUserOffDayFromApi();
      },
      onCancel() { },
    });
  };

  const handleResetAllUserOffDayFromApi = async () => {
    const hide = message.loading(
      intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật...' }),
    );
    try {
      await resetAllUserOffDay();
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.updated',
          defaultMessage: 'Đã cập nhật thành công!',
        }),
      );
      setValueFilter({...valueFilter})
      return true;
    } catch (error) {
      hide();
      message.error(
        intl.formatMessage({
          id: 'component.message.updatedError',
          defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!',
        }),
      );
      if (actionRef.current) actionRef.current.reload();
      return false;
    }
  };

  const dataDepartment = fetchDepartment();
  const dataContract = fetchContract();
  const dataUserOffToday = fetchUserOffToday();
  const dataUserName = fetchUserName();

  const columns = configColumns({
    onBan: handleBan,
    onUpdate: (e: API.UserListItem) => {
      handleCreateUpdateModalVisible(true);
      setCurrentRow({ ...e });
      dataContract;
    },
    onReset: handleReset,
    onResetOffDay: handleResetOffDay,
    onBackup: (e: API.UserListItem) => {
      handleBackupOffDayModalVisible(true);
      setCurrentRow({ ...e });
      setTypeBackup(TypeBackup.ONE_USER);
    },
    checkAccess,
    fetchDepartment: dataDepartment,
    fetchContract: dataContract,
    fetchUserOffToday: dataUserOffToday,
    fetchDepartmentSearch: departmentSearch,
    fetchUserName: dataUserName,
  });

  return (
    <PageContainer>
      <WarningUserInfo />
      {listAlert && listAlert.length > 0 && (
        <div>
          <span style={{ color: 'red' }}>
            <FormattedMessage id={"pages.user.list.warningContract"} />: {listAlert.length + " "}
            <FormattedMessage id="pages.user.list.user" />
          </span>
          <span>
            {listAlert && listAlert.length > 0 && <ModalShowListError values={listAlert} />}
          </span>
        </div>
      )}
      <FilterBar
        handleChangeFilter={handleChangeValueFilter}
        valueFilter={valueFilter}
        checkAccess={checkAccess}
        fetchDepartment={dataDepartment}
        fetchContract={dataContract}
        fetchUserOffToday={dataUserOffToday}
        fetchDepartmentSearch={departmentSearch}
        fetchUserName={dataUserName}
        roles={roles}
      />
      <ProTable<API.UserListItem, API.UserQueryParams>
        debounceTime={300}
        search={ false }
        options={{
          density: false,
          reload: false,
        }}
        actionRef={actionRef}
        pagination={{
          pageSize: PAGE_SIZE,
          showTotal: (total, [rangeStart, rangeEnd]) => (
            <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />
          ),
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
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              handleCreateUpdateModalVisible(true);
            }}
            disabled={!checkAccess.createUpdateUser}>
            <PlusOutlined /> <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
          </Button>,
          <Tooltip title={'Import contract histories'}>
            <Button
              type="primary"
              icon={<VerticalAlignTopOutlined />}
              onClick={() => setUploadFileForm(true)}
              disabled={!checkAccess.importExcelContractHistories}>
            </Button>
          </Tooltip>,
          <Tooltip title={'Import user'}>
            <Button
              type="primary"
              icon={<VerticalAlignTopOutlined />}
              onClick={() => setUploadFileUser(true)}
              disabled={!checkAccess.createUpdateUser}>
            </Button>
          </Tooltip>,
          <BtnExportContract text={'Export Contract History'} />,
          <BtnExportHeadCount text={'Export Head Count'} />,
          <ExportListUserBtn users={dataUser} departments={departmentSearch || {}} />,
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              handleResetAllUserOffDay();
            }}
            className={
              checkAccess.resetOffDay && initialState?.currentUser?.username === AccountAdmin
                ? ''
                : stylesIndex.disabledOffDay
            }
            disabled={!checkAccess.resetOffDay}>
            <SyncOutlined />{' '}
            <FormattedMessage id="pages.searchTable.resetOffDay" defaultMessage="Reset offDay" />
          </Button>,
          <div>
            {checkAccess.resetOffDay && initialState?.currentUser?.username === AccountAdmin && (
              <Button
                type="primary"
                key="primary"
                onClick={() => {
                  handleBackupOffDayModalVisible(true);
                  setTypeBackup(TypeBackup.ALL_USER);
                }}
                className={
                  checkAccess.resetOffDay && initialState?.currentUser?.username === AccountAdmin
                    ? ''
                    : stylesIndex.disabledOffDay
                }
                disabled={!checkAccess.resetOffDay}>
                <FileSyncOutlined />{' '}
                <FormattedMessage
                  id="pages.searchTable.backupOffDay"
                  defaultMessage="Backup offDay"
                />
              </Button>
            )}
          </div>,
          <div>
            {checkAccess.resetOffDay && initialState?.currentUser?.username === AccountAdmin && (
              <Button
                type="primary"
                key="primary"
                onClick={() => {
                  handleReserveOffDayModalVisible(true);
                }}
                className={
                  checkAccess.resetOffDay && initialState?.currentUser?.username === AccountAdmin
                    ? ''
                    : stylesIndex.disabledOffDay
                }
                disabled={!checkAccess.resetOffDay}>
                <PlusOutlined /> <FormattedMessage id="pages.searchTable.reserveOffDay" defaultMessage="Reserve offDay" />
              </Button>
            )}
          </div>,
        ]}
        columns={columns}
        dataSource={dataTable}

      />
      <UploadFileForm
        modalVisible={uploadFileForm}
        onCancel={() => {
          setUploadFileForm(false);
          if (actionRef.current && actionRef.current.reloadAndRest) {
            actionRef?.current?.reloadAndRest();
          }
        }}
      />
      <UploadFileUser
        modalVisible={uploadFileUser}
        onCancel={() => {
          setUploadFileUser(false);
          if (actionRef.current && actionRef.current.reloadAndRest) {
            actionRef?.current?.reloadAndRest();
          }
        }}
      />
      <CreateUpdateForm
        roles={roles}
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAdd(value);
            if (success) {
              handleCreateUpdateModalVisible(false);
              setCurrentRow(undefined);
              history.push(ROUTES.USERS_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') cb();
            }
            setValueFilter({...valueFilter})
            return;
          }
          const success = await handleUpdate(currentRow?.id, value);
          if (success) {
            handleCreateUpdateModalVisible(false);
            setCurrentRow(undefined);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') cb();
            setValueFilter({...valueFilter})
          }
        }}
        onCancel={() => {
          handleCreateUpdateModalVisible(false);
          setCurrentRow(undefined);
          if (actionRef.current && actionRef.current.reloadAndRest) {
            actionRef?.current?.reloadAndRest();
          }
        }}
        modalVisible={createUpdateModalVisible}
        values={currentRow}
      />
      <BackupOffDay
        onSubmit={async (value, cb) => {
          handleBackupOffDayModalVisible(false);
          setCurrentRow(undefined);
          setTypeBackup('');
          if (actionRef.current && actionRef.current.reloadAndRest) {
            actionRef?.current?.reloadAndRest();
          }
          if (typeof cb === 'function') cb();
          setValueFilter({...valueFilter})
        }}
        onCancel={() => {
          handleBackupOffDayModalVisible(false);
          setCurrentRow(undefined);
          setTypeBackup('');
          if (actionRef.current && actionRef.current.reloadAndRest) {
            actionRef?.current?.reloadAndRest();
          }
        }}
        modalVisible={backupOffDayModalVisible}
        values={currentRow}
        typeBackup={typeBackup}
      />
      <ReserveOffDay
        onSubmit={async (value, cb) => {
          handleReserveOffDayModalVisible(false);
          setCurrentRow(undefined);
          setTypeBackup('');
          if (actionRef.current && actionRef.current.reloadAndRest) {
            actionRef?.current?.reloadAndRest();
          }
          if (typeof cb === 'function') cb();
          setValueFilter({...valueFilter})
        }}
        onCancel={() => {
          handleReserveOffDayModalVisible(false);
          setCurrentRow(undefined);
          setTypeBackup('')
          if (actionRef.current && actionRef.current.reloadAndRest) {
            actionRef?.current?.reloadAndRest();
          }
        }}
        modalVisible={reserveOffDayModalVisible}
        values={currentRow}
        typeBackup={typeBackup}
        users={listUser}
      />
    </PageContainer>
  );
};

export default UserList;
