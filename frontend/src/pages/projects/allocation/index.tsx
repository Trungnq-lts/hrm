import { PageContainer } from '@ant-design/pro-layout';
import AllocationTable from './component/allocationTable';

const Statistical = () => {
  return (
    <PageContainer>
      <div style={{ padding: 10, background: '#ffff', borderRadius: 5 }}>
        <AllocationTable />
      </div>
    </PageContainer>
  );
};
export default Statistical;
