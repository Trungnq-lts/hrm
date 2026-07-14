import access from '@/access';
import {
  addDepartment,
  deleteDepartment,
  fetchTotalEmployeeInProject,
  listDepartment,
  listDepartmentTable,
  updateDepartment,
} from '@/services/lotus/departments';
import { PAGE_SIZE } from '@/utils/consts';
import { PlusOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { Button, message, Modal } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FormattedMessage, useIntl, useModel } from 'umi';
import PagingTotal from '../users/components/PagingTotal';
import { configColumns } from './column';
import CreateUpdateDepartment from './component/CreateUpdateDepartment';
import type { ResponseError } from 'umi-request';
import FilterBar from './component/FilterBar';
import { getCompany } from '@/services/lotus/company';

const DepartmentPage: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const actionRef = useRef<ActionType>();
  const intl = useIntl();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<API.Department>();
  const [totalEmployee, setTotalEmployee] = useState<() => Promise<API.Department>>();
  const [department, setDepartment] = useState<API.Department[]>([]);
  const [companies, setCompanies] = useState<API.Company[]>([]);

  useEffect(() => {
    async function fetchData() {
      const [departments, companies] = await Promise.all([listDepartment(), getCompany()])
      setDepartment(departments?.data || []);
      setCompanies(companies?.data || [])
    }
    fetchData();
    setTotalEmployee(fetchTotalEmployeeInProject);
  }, []);

  const fetchTotalEmployee = () => {
    let rs: { id?: string, total?: number }[] = [];
    const value = Promise.resolve(totalEmployee);
    value.then((data: any) => {
      if (data && data.length > 0) {
        for (const r of data) {
          rs.push({ id: r?.id || '', total: r?.total || 0 });
        }
      }
    })
      .catch(err => console.log(err));
    return rs;
  };

  const handleAddDepartment = async (values: API.Department) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );
    return await addDepartment(values)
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
      .catch(e => {
        message.error(
          intl.formatMessage({
            id: 'component.message.addedError',
            defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!'
          })
        );
        return false;
      });
  };
  
  const handleUpdateDepart = async (values: API.Department, id: string) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.updateing',
        defaultMessage: 'Đang cập nhật....'
      })
    );
    return await updateDepartment(values, id)
      .then(() => {
        hide();
        message.success(
          intl.formatMessage({
            id: 'component.message.updated',
            defaultMessage: 'Cập nhật thành công!'
          })
        );
        return true;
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
  const handleDelete = (e: API.Department) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.searchTable.confirmDeleted',
        defaultMessage: 'Bạn chắc chắn muốn xóa!'
      }),
      onOk() { deleteDepartmentAPI(e.id || '') },
      onCancel() { },
    });
  };

  const deleteDepartmentAPI = async (id: string) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.deleting',
        defaultMessage: 'Đang xóa ...'
      }),
    );
    await deleteDepartment(id)
      .then(() => {
        hide();
        message.success(
          intl.formatMessage({
            id: 'component.message.deleted',
            defaultMessage: 'Đã xóa thành công!'
          })
        );
        setValueFilter({...valueFilter})
      })
      .catch(e => {
        hide();
        const err = e as ResponseError<API.ResError>;
        const { data } = err;
        message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg, }));
        return false;
      });
    if (actionRef.current) actionRef.current.reload();
  };

  const dataTotalEmployee = fetchTotalEmployee();
  const columns = configColumns({
    onDelete: handleDelete,
    onUpdate: (e: API.Department) => {
      handleCreateUpdateModalVisible(true);
      setCurrentRow(e);
    },
    checkAccess,
    fetchTotalEmployee: dataTotalEmployee
  });

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
      name: '',
      code: '',
    };
  }, []);
  const [valueFilter, setValueFilter] = useState<API.DepartmentQueryParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.DepartmentQueryParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTable, setDataTable] = useState<API.DepartmentQueryParams[]>([]);
  useEffect(() => {
    listDepartmentTable(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTable(data?.data || []);
      })
  }, [valueFilter]);
  return (
    <PageContainer>
      <FilterBar
        handleChangeFilter={handleChangeValueFilter}
        companies={companies}
        departments={department}
      />
      <ProTable<API.Department, API.DepartmentQueryParams>
        debounceTime={300}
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
        search={false}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              handleCreateUpdateModalVisible(true);
            }}
            disabled={!checkAccess.createUpdateCustomer}>
            <PlusOutlined /> <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
          </Button>,
        ]}
        columns={columns}
        dataSource={dataTable}
        options={{
          density: false,
          reload: false,
        }}
        request={listDepartmentTable}
      />
      <CreateUpdateDepartment
        modalVisible={createUpdateModalVisible}
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAddDepartment(value);
            if (success) {
              handleCreateUpdateModalVisible(false);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
            setValueFilter({...valueFilter})
            return;
          }

          const success = await handleUpdateDepart(value, currentRow?.id);
          if (success) {
            handleCreateUpdateModalVisible(false);
            setCurrentRow(undefined);
            if (actionRef.current) {
              actionRef.current.reload();
            }
            if (typeof cb === 'function') {
              cb();
            }
            setValueFilter({...valueFilter})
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
