import ProTable, { ActionType } from '@ant-design/pro-table';
import { listUserAllocation } from '@/services/lotus/allocations';
import { useEffect, useRef, useState } from 'react';
import moment from 'moment';
import PagingTotal from '@/pages/users/components/PagingTotal';
import { FormattedMessage, useModel } from 'umi';
import access from '@/access';
import { configColumns } from './columnEffortMember';
import { ProFormDatePicker } from '@ant-design/pro-form';

const Statistical = (props: { userId: string }) => {
  const actionRef = useRef<ActionType>();
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const columns = configColumns({ checkAccess });
  const [date, setDate] = useState(moment().format('YYYY-MM'));
  const [currentDate, setCurrentDate] = useState(moment().format('YYYY-MM'))
  const [dataListUserAllocation, setListUserAllocation] = useState<API.UserAllocation[]>([]);
  useEffect(() => {
    fetchAPI();
  }, [currentDate,props.userId]);

  async function fetchAPI() {
    const params = { month: currentDate };
    const datalistUserAllocation = await listUserAllocation(params, {}, props.userId);
    setListUserAllocation(datalistUserAllocation?.data);
  }
  return (
    <>
      <ProFormDatePicker
        fieldProps={{
          value: moment(currentDate),
          picker: 'month',
          format: 'YYYY-MM',
          onChange: value => {
            if (value) setCurrentDate(value.format('YYYY-MM'))
          },
        }}
        label={
          <FormattedMessage id="pages.statisticalTable.allocate.month" defaultMessage="Tháng" />
        }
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
          }
        }}
        search={false}
        toolBarRender={false}
        dataSource={dataListUserAllocation ?? []}
        onSubmit={params => { if (params.month) setDate(params.month + '') }}
        columns={columns}
        pagination={{
          pageSize: 5,
          current: 1,
          showTotal: (total, [rangeStart, rangeEnd]) => <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />,
        }}
      />
    </>
  );
};
export default Statistical;
