import { PageContainer } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { configColumns, UserAllocation, UserAllocationParam } from './column';
import { listUserAllocation } from '@/services/lotus/allocations';
import { useEffect, useRef } from 'react';
import { useIntl } from 'umi';

const Statistical = () => {
  const actionRef = useRef<ActionType>();
  const intl = useIntl();

  // const [month,setMonth] = useState<number>((new Date).getMonth()+1);
  // // const [selectMonth,setSelectMonth] = useState(Array.from(new Array(12).keys()))
  const columns = configColumns();

  useEffect(() => {
    //convertAllocation();
    //testAPI()
  }, []);

  const showing = (rangeStart: number, rangeEnd: number, total: number) => {
    return intl.formatMessage({
      id: 'pages.table.pagination',
      defaultMessage: 'Hiển thị {rangeStart} - {rangeEnd} trên {total} bản ghi',
    },
      {
        rangeStart: rangeStart,
        rangeEnd: rangeEnd,
        total: total
      })
  }

  return (
    <PageContainer>
      <ProTable<UserAllocation, UserAllocationParam>
        actionRef={actionRef}
        // pagination={{
        //   pageSize: PAGE_SIZE,
        // }}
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
        search={{
          labelWidth: 120,
        }}
        request={listUserAllocation}
        columns={columns}
        pagination={{
          pageSize: 3,
          current: 1,
          showTotal: (total, range) => (
            <div>{showing(range[0], range[1], total)}</div>
          )
        }}
      />
    </PageContainer>
  );
};
export default Statistical;
