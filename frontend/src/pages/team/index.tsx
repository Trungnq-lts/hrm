import access from '@/access';
import { PAGE_SIZE } from '@/utils/consts';
import { PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { Button, message, Modal } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FormattedMessage, useIntl, useModel } from 'umi';
import PagingTotal from '../users/components/PagingTotal';
import { configColumns } from './columns';
import type { ResponseError } from 'umi-request';
import { createTeam, deleteTeam, listTeamTable, updateTeam } from '@/services/lotus/team';
import CreateUpdateTeam from './components/CreateUpdateTeam';
import FilterBar from './components/FilterBar';
import { listDepartment } from '@/services/lotus/departments';
import { getCompany } from '@/services/lotus/company';

const DepartmentPage: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const actionRef = useRef<ActionType>();
  const intl = useIntl();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<API.TeamItem>();
  const [companies, setCompanies] = useState<API.Company[]>([]);
  const [departments, setDepartments] = useState<API.Department[]>([]);
  const [refresh, setrefresh] = useState<boolean>(false);

  const handleAddTeam = async (values: API.TeamItem) => {
    return await createTeam(values)
      .then(() => {
        message.success(
          intl.formatMessage({
            id: 'component.message.addedSuccessfully',
            defaultMessage: 'Thêm mới thành công!'
          })
        );
        setrefresh(!refresh)
        return true;
      })
      .catch(e => {
        const error = e as ResponseError<API.ResError>;
        message.error(
          intl.formatMessage({
            id: `error.${error?.data?.msg}`,
            defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!'
          })
        );
        return false;
      });
  };

  const handleUpdateTeam = async (values: API.TeamItem, id: string) => {
    return await updateTeam(values, id)
      .then(() => {
        message.success(
          intl.formatMessage({
            id: 'component.message.updated',
            defaultMessage: 'Cập nhật thành công!'
          })
        );
        setrefresh(!refresh);
        return true
      })
      .catch(e => {
        message.error(
          intl.formatMessage({
            id: 'component.message.updatedError',
            defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!'
          }),
        );
      });
  };
  const handleDelete = (e: API.TeamItem) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.searchTable.confirmDeleted',
        defaultMessage: 'Bạn chắc chắn muốn xóa!'
      }),
      onOk() { handleDeleteTeam(e.id || '') },
      onCancel() { },
    });
  };

  const handleDeleteTeam = async (id: string) => {
    await deleteTeam(id)
      .then(() => {
        message.success(
          intl.formatMessage({
            id: 'component.message.deleted',
            defaultMessage: 'Đã xóa thành công!'
          })
        );
        setrefresh(!refresh);
        return true;
      })
      .catch(e => {
        const err = e as ResponseError<API.ResError>;
        const { data } = err;
        message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg, }));
        return false;
      });
    if (actionRef.current) actionRef.current.reload();
  };

  const columns = configColumns({
    onDelete: (e: API.TeamItem) => {
      handleDelete(e);
      setCurrentRow(undefined);
    },
    onUpdate: (e: API.TeamItem) => {
      handleCreateUpdateModalVisible(true);
      setCurrentRow(e);
    },
    checkAccess,
  });

  useEffect(() => {
    async function fetchData() {
      const companies = await getCompany()
      setCompanies(companies?.data || [])
    }
    fetchData();
  }, []);

  const [companyId, setcompanyId] = useState<string>('')
  useEffect(() => {
    async function fetchData() {
      const departments = await listDepartment()
      const listData = departments?.data.filter((department: API.Department) => department.companyId === companyId)
      setDepartments(listData|| []);
    }
    fetchData();
  }, [companyId]);


  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
    };
  }, []);

  const [valueFilter, setValueFilter] = useState<API.TeamQueryParams>(initValueFilter);
  const handleChangeValueFilter = (value: API.TeamQueryParams) => {
    if(value?.companyId) setcompanyId(value?.companyId);
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTable, setDataTable] = useState<API.TeamItem[]>([]);
  useEffect(() => {
    listTeamTable(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTable(data?.data || []);
      })
  }, [valueFilter, refresh]);
  return (
    <PageContainer>
      <FilterBar
        handleChangeFilter={handleChangeValueFilter}
        companies={companies}
        departments={departments}
      />
      <ProTable<API.TeamItem, API.TeamQueryParams>
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          pageSize: PAGE_SIZE,
          showTotal: (total, [rangeStart, rangeEnd]) => (
            <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />
          ),
        }}
        rowKey="id"
        options={{
          density: false,
          reload: false,
        }}
        search={false}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              handleCreateUpdateModalVisible(true);
            }}
            disabled={!checkAccess.createUpdateCustomer}>
            <PlusOutlined /> <FormattedMessage id="pages.department.table.createTeam" defaultMessage="Tạo bộ phận" />
          </Button>
        ]}
        columns={columns}
        dataSource={dataTable}
      />
      <CreateUpdateTeam
        modalVisible={createUpdateModalVisible}
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAddTeam(value);
            if (success) handleCreateUpdateModalVisible(false);
            if (typeof cb === 'function') {
              cb();
            }
            return;
          }

          const success = await handleUpdateTeam(value, currentRow?.id);
          if (success) handleCreateUpdateModalVisible(false);
          if (typeof cb === 'function') {
            cb();
          }
          
        }}
        onCancel={() => {
          handleCreateUpdateModalVisible(false);
          setCurrentRow(undefined);
        }}
        values={currentRow}
      />
    </PageContainer>
  );
};
export default DepartmentPage;
