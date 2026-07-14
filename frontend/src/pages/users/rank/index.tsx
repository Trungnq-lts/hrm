import access from '@/access';
import { PageContainer } from '@ant-design/pro-layout';
import React, { memo } from 'react';
import { useModel } from 'umi';
import RanksTable from './components/RanksTable';

const RankList: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);

  return <PageContainer>{checkAccess?.listRank && <RanksTable />}</PageContainer>;
};

export default memo(RankList);
