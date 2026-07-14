import React, { useEffect, useState } from 'react';
import { Tabs } from 'antd';
import { FormattedMessage, useParams } from 'umi';
import { PageContainer } from '@ant-design/pro-layout';
import { getCVById } from '@/services/lotus/cv';
import TabPane from '@ant-design/pro-card/lib/components/TabPane';
import CVInformation from './components/information';
import CVDetail from './components/cvDetail';
export type Params = {
  id: string;
};
const CVDetails: React.FC = () => {
  const [activeTab, setActiveTabs] = useState('1');
  const id = useParams<Params>().id;
  const [cvId, setCvId] = useState<string>();
  const [candidateId, setCandidateId] = useState<string>();
  useEffect(() => {
    getCVById(id).then(data => {
      setCvId(data.id);
      setCandidateId(data?.candidates[0]?.id)
    })
  }, [id]);
  return (
    <PageContainer>
      <Tabs onChange={(key) => setActiveTabs(key)} defaultActiveKey={activeTab} type="card">
        <TabPane
          tab={<FormattedMessage id={'pages.cv.information.candidate'} defaultMessage="Thông tin chi tiết" />}
          key="1"
        >
          <CVDetail cvId={cvId} candidateId={candidateId} />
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
export default CVDetails;
