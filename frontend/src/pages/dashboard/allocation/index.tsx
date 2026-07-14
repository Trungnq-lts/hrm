import ProTable, { ActionType } from '@ant-design/pro-table';
import { configColumns } from './column';
import { listUserCurrentAllocationDashboard } from '@/services/lotus/allocations';
import { useEffect, useMemo, useRef, useState } from 'react';
import PagingTotal from '@/pages/users/components/PagingTotal';
import FilterBar from './FilterBar';

const Statistical = () => {
  const actionRef = useRef<ActionType>();
  const columns = configColumns();

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
    };
  }, []);
  const [valueFilter, setValueFilter] = useState<API.UserAllocationParam>(initValueFilter);

  const handleChangeValueFilter = (value: API.UserAllocationParam) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTable, setDataTable] = useState<API.UserAllocation[]>([]);
  useEffect(() => {
    listUserCurrentAllocationDashboard(valueFilter, { current: 1, })
      .then((data) => {
        setDataTable(data.data || []);
      })
  }, [valueFilter]);

  return (<>
    <FilterBar 
      handleChangeFilter={handleChangeValueFilter}
    />
    <ProTable<API.UserAllocation, API.UserAllocationParam>
      debounceTime={300}
      actionRef={actionRef}
      rowKey="username"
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
      columns={columns}
      pagination={{
        pageSize: 5,
        current: 1,
        showTotal: (total, [rangeStart, rangeEnd]) => <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />,
      }}
      options={{ density: false, reload: false }}
      dataSource={dataTable}
    />
  </>
  );
};
export default Statistical;
