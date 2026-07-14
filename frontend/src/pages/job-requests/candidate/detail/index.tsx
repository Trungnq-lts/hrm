import React, { useEffect, useState } from 'react';
import { Tabs } from 'antd';
import { FormattedMessage, useParams } from 'umi';
import { PageContainer } from '@ant-design/pro-layout';
import TabPane from '@ant-design/pro-card/lib/components/TabPane';
import CVInformation from './components/information';
import CVDetail from './components/cvDetail';
import { getCandidateById } from '@/services/lotus/candidate';
export type Params = {
  id: string;
};
const CandidateDetail: React.FC = () => {
  const [activeTab, setActiveTabs] = useState('1');
  const id = useParams<Params>().id;
  const [candidate, setCandidate] = useState<API.CandidateListItem>({} as API.CandidateListItem);
  const [cvId, setCvId] = useState<string>();

  useEffect(() => {
    getCandidateById(id).then(response => {
      setCandidate(response);
    })
  }, [id]);

  useEffect(() => {
    setCvId(candidate.cvId)
  }, [candidate]);
  return (
    <PageContainer>
      <Tabs onChange={(key) => setActiveTabs(key)} defaultActiveKey={activeTab} type="card">
        <TabPane
          tab={<FormattedMessage id={'pages.cv.information.candidate'} defaultMessage="Thông tin chi tiết" />}
          key="1"
        >
          <CVDetail cvId={cvId} candidateId={id} />
        </TabPane>
        <TabPane
          tab={<FormattedMessage id={'pages.cv.information.detail.comment'} defaultMessage="Lịch sử loại nhân viên" />}
          key="2"
        >
          <CVInformation cvId={cvId} />
        </TabPane >
      </Tabs>
    </PageContainer>
  );
};
export default CandidateDetail;