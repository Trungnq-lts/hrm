import { PlusOutlined } from '@ant-design/icons';
import { Button, message, Modal, Tooltip } from 'antd';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useIntl, FormattedMessage, useModel, history } from 'umi';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import type { FormValueType } from './components/CreateUpdateProject';
import { configColumns } from './columns';
import access from '@/access';
import { PAGE_SIZE } from '@/utils/consts';
import CreateUpdateRequest from './components/CreateUpdateProject';
import {
  addListProject,
  addProject,
  deleteProject,
  listProjects,
  updateProject,
} from '@/services/lotus/project';
//upload icon
import {
  CloudUploadOutlined
} from '@ant-design/icons';
import { convertDataCreateUpdate } from './helper';
import { getMyProjects } from '@/services/lotus/me';
import stylesIndex from './index.styles.less';
import PagingTotal from '@/pages/users/components/PagingTotal';
import type { ResponseError } from 'umi-request';
import { getListDepartment } from '@/services/lotus/departments';
import { ROUTES } from '@/consts/route';
import { userIdAndName } from '@/services/lotus/user';
import ExportProjectBtn from './components/ExportProjectBtn';
import DownloadListProjectBtn from './components/DownloadListProjectBtn';
import FilterBar from './components/FilterBar';
import { projectStatus } from '@/consts/project';
import History from './components/History';

const UserList: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  /**
   * @en-US The pop-up window of the distribution update window
   * */
  const intl = useIntl();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const [historyModalVisible, handleHistoryModalVisible] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const [currentRow, setCurrentRow] = useState<API.ProjectListItem>();
  const [departments, setDepartments] = useState<API.DepartmentList>();
  const [users, setUsers] = useState<API.UserIdAndName[]>();
  const [projects, setProjects] = useState<API.ProjectListItem[]>([]);

  /**
   * @en-US Add node
   * @param fields
   */
  useEffect(() => {
    async function fetchDepartmentAPI() {
      const dataDepartments = await getListDepartment();
      const dataUsers = await userIdAndName();
      setDepartments(dataDepartments)
      setUsers(dataUsers);
    }
    fetchDepartmentAPI();
  }, []);


  const handleAdd = async (fields: FormValueType) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );
    try {
      await addProject(convertDataCreateUpdate(fields));
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.addedSuccessfully',
          defaultMessage: 'Thêm mới thành công!',
        }),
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

  const handleUpdate = async (fields: FormValueType, id?: String) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.updateing',
        defaultMessage: 'Đang tạo....',
      }),
    );
    try {
      await updateProject(convertDataCreateUpdate(fields), id);
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.updated',
          defaultMessage: 'Cập nhật thành công!',
        }),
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

  const handleDeleteFromApi = async (id?: String) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.deleting',
        defaultMessage: 'Đang xóa ...',
      }),
    );
    try {
      await deleteProject(id);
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

  const handleDelete = (e: API.ProjectListItem) => {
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

  const columns = configColumns({
    onDelete: handleDelete,
    onUpdate: (e: API.ProjectListItem) => {
      handleCreateUpdateModalVisible(true);
      var customDateProject = e;
      customDateProject.dateRange = [customDateProject.startAt, customDateProject.endAt];
      setCurrentRow({ ...customDateProject });
    },
    onHistory: (e: API.ProjectListItem) => {
      handleHistoryModalVisible(true);
      setCurrentRow({ ...e });
    },
    onAddMember: (e: API.ProjectListItem) => {
      var customDateProject = e;
      customDateProject.dateRange = [customDateProject.startAt, customDateProject.endAt];
      setCurrentRow({ ...customDateProject });
    },
    checkAccess,
    initialState,
    fetchDepartment: departments?.data,
    users,
  });

  // handle up load excel.
  const [showInputExcel, setShowInputExcel] = useState(false);
  const [selectedFile, setSelectedFile] = useState<any>();
  const onFileChange = (event: any) => {
    setSelectedFile(event.target.files[0]);
  };

  //call api update
  const onFileUpload = async () => {
    if (!selectedFile) {
      message.error(
        intl.formatMessage({
          id: 'component.message.noFile',
          defaultMessage: 'Chưa có tệp nào.',
        }),
      );
      return false;
    }
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      hide();
      const success = await addListProject(formData);
      success &&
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

  const textInputExcel = {
    id: 'pages.import.excel.button.text.project',
    defaultMessage: 'Ấn vào đây để nhập danh sách dự án từ file excel của bạn.',
  }
  const textUploadExcel = {
    id: 'pages.import.excel.button.text.upload',
    defaultMessage: 'Nhập danh sách dự án từ file excel của bạn.'
  }

  const handleOk = () => {
    setShowInputExcel(false)
  }
  const handleCancel = () => {
    setShowInputExcel(false)
  }

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
      status: projectStatus.IN_PROGRESS,
      isMyProject: checkAccess?.getAllProject ? '' : initialState?.currentUser?.id,
    };
  }, []);

  const [valueFilter, setValueFilter] = useState<API.ProjectQueryParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.ProjectQueryParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTable, setDataTable] = useState<API.ProjectListItem[]>();
  useEffect(() => {
    listProjects(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTable(data?.data || []);
        setProjects(data?.data || [])
      })
  }, [valueFilter]);

  return (
    <PageContainer>
      {/*imput upload file excel */}
      {initialState?.currentUser?.roleId === 1 && (
        <Modal
          visible={showInputExcel}
          onCancel={handleCancel}
          onOk={handleOk}
        >
          <div style={{ paddingBottom: '10px' }}>
            {showInputExcel && (
              <div style={{ textAlign: "center" }}>
                <div style={{ paddingBottom: '20px' }}>
                  <h3>{intl.formatMessage(textUploadExcel)}</h3>
                  <input type="file" onChange={event => onFileChange(event)} style={{ width: 200 }} />
                  <button className={stylesIndex.buttonImportExcel} onClick={() => onFileUpload()}>
                    Upload!
                  </button>
                </div>
                <div >
                  <DownloadListProjectBtn />
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
      {(checkAccess?.getAllProject) ? (
        <>
          <FilterBar
            handleChangeFilter={handleChangeValueFilter}
            checkAccess={checkAccess}
            fetchDepartment={departments?.data}
            users={users}
            valueFilter= {valueFilter}
          />
          <ProTable<API.ProjectListItem, API.ProjectQueryParams>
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
                    handleCreateUpdateModalVisible(true);
                    setCurrentRow({} as API.ProjectListItem);
                  }}
                  disabled={!checkAccess.createProject}>
                  <PlusOutlined />{' '}
                  <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
                </Button>,
                <Tooltip title={intl.formatMessage(textInputExcel)}>
                  <CloudUploadOutlined className={stylesIndex.hoverIcon} onClick={() => setShowInputExcel(!showInputExcel)} />
                </Tooltip>,
                <Tooltip title={intl.formatMessage({
                  id: 'pages.project.management.export',
                  defaultMessage: 'Tải xuống bản excel'
                })}><div><ExportProjectBtn projects={projects} users={users} /></div></Tooltip>,
              ];
            }}
            postData={(data) => {
              data.sort(function (a, b) {
                if (a.customer.code < b.customer.code) { return -1; }
                if (a.customer.code > b.customer.code) { return 1; }
                return 0;
              })
              const ltsCustomer = data.filter(x => x.customer.code === 'LTS')
              const otherCutomer = data.filter(x => x.customer.code !== 'LTS')
              let newData = otherCutomer.concat(ltsCustomer)
              return newData
            }}
            columns={columns}
            dataSource={dataTable}
            options={{
              density: false,
              reload: false,
            }}
          />
        </>

      ) : (
          <>
            <FilterBar
              handleChangeFilter={handleChangeValueFilter}
              checkAccess={checkAccess}
              fetchDepartment={departments?.data}
              users={users}
              valueFilter={valueFilter}
            />
            <ProTable<API.ProjectListItem, API.ProjectQueryParams>
              actionRef={actionRef}
              rowKey="id"
              search={false}
              dataSource={dataTable}
              columns={columns}
              pagination={{
                showTotal: (total, [rangeStart, rangeEnd]) => <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />,
              }}
              toolBarRender={() => {
                return [
                  <Button
                    type="primary"
                    key="primary"
                    onClick={() => {
                      handleCreateUpdateModalVisible(true);
                      setCurrentRow({} as API.ProjectListItem);
                    }}
                    className={(checkAccess.createProject) ? '' : stylesIndex.buttonDisplay}
                  >
                    <PlusOutlined />{' '}
                    <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
                  </Button>,
                ];
              }}
              options={{
                density: false,
                reload: false,
              }}
            />
          </>
      )}
      <CreateUpdateRequest
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAdd(value);
            if (success) {
              handleCreateUpdateModalVisible(false);
              history.push(ROUTES.PROJECTS_LIST);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
            return;
          }
          const success = await handleUpdate(value, currentRow?.id);

          if (success) {
            handleCreateUpdateModalVisible(false);
            setCurrentRow(undefined);
            if (actionRef.current) {
              actionRef.current.reload();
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
        departments={departments}
      />
      <History
        onCancel={() => {
          handleHistoryModalVisible(false);
          setCurrentRow(undefined);
        }}
        modalVisible={historyModalVisible}
        values={currentRow}
      />
    </PageContainer>
  );
};

export default UserList;
