import { PAGE_SIZE } from '@/utils/consts';
import { PageContainer } from '@ant-design/pro-layout';
import ProTable from '@ant-design/pro-table';
import { data } from './component/fakeData';
// import { data } from './component/fakeData';
import { configColumns, StatisticalDot } from './component/unallocationColumn';

const Statistical = () => {
  const columns = configColumns();
  return (
    <PageContainer>
      <ProTable<StatisticalDot>
        pagination={{
          pageSize: PAGE_SIZE,
        }}
        rowKey="id"
        form={{
          syncToUrl: (values, type) => {
            if (type === 'get') {
              return { ...values, created_at: [values.startTime, values.endTime] };
            }
            return values;
          }
        }}
        search={{
          labelWidth: 120,
        }}
        columns={columns}
        dataSource={data}
      />
    </PageContainer>
  );
};
export default Statistical;
