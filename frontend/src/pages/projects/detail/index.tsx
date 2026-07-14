import { getProjectById } from '@/services/lotus/project';
import { userIdAndName } from '@/services/lotus/user';

import { PageContainer } from '@ant-design/pro-layout';
import { Tabs } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { FormattedMessage, useModel, useParams } from 'umi';
import GeneralTab from './component/GeneralTab';
import MemberTab from './component/MemberTab';
import AllocationTab from './component/AllocationTab';
import PlanTab from './component/PlanTab';
import { ProjectRoles } from '@/consts/roles';
import access from '@/access';
import BudgetPlanTab from './component/BudgetTab';
const { TabPane } = Tabs;
export type Params = {
  id: string;
};

export interface UserSelectItem {
  label: string;
  value: string;
}
const ProjectDetail = () => {
  const [activeTab, setActiveTabs] = useState('1');
  const [projectData, setProjectData] = useState<API.ProjectListItem>({} as API.ProjectListItem);
  const [isRefresh, setIsRefresh] = useState(false);
  const { initialState } = useModel('@@initialState');
  const currentUser = initialState?.currentUser;
  const [users, setUsers] = useState<UserSelectItem[]>([]);
  const id = useParams<Params>().id;
  const checkAccess = access(initialState);

  const refreshPage = () => setIsRefresh(preState => !preState)
  useEffect(() => {
    getProjectById(id).then((project) => {
      setProjectData(project);
    });
  }, []);
  useEffect(() => {
    userIdAndName().then(data => {
      setUsers(data.map(user => ({ label: user?.username || "", value: user?.id || "" })));
    })

  }, []);

  const isPMOfProject = useMemo(() => {
    const PM = projectData?.userProjects?.find(userProject => userProject?.roleInProject === ProjectRoles.PM);
    return PM?.userId === currentUser?.id;
  }, [projectData])

  return (
    <PageContainer
      header={{
        title: projectData?.title,
        breadcrumb: {}
      }}
    >
      <Tabs onChange={(key) => setActiveTabs(key)} defaultActiveKey={activeTab} type="card">
        <TabPane
          tab={
            <FormattedMessage id={'pages.project.detail.tab.general'} defaultMessage="General" />
          }
          key="1"
        >
          <GeneralTab users={users} data={projectData} />
        </TabPane>
        <TabPane
          tab={<FormattedMessage id={'pages.project.detail.tab.member'} defaultMessage="Member" />}
          key="2"
        >
          <MemberTab projectData={projectData as API.Project} users={users} isPM={isPMOfProject} refreshPage={refreshPage} isRefresh={isRefresh} />
        </TabPane>
        <TabPane
          tab={<FormattedMessage id={'pages.project.detail.tab.allocation'} defaultMessage="Allocation" />}
          key="3"
        >
          <AllocationTab isRefresh={isRefresh} refreshPage={refreshPage} projectData={projectData as API.Project} />
        </TabPane>
        {
          checkAccess.viewReport && <TabPane
            tab={<FormattedMessage id={'pages.project.detail.tab.plan'} defaultMessage="" />}
            key="5"
          >
            <PlanTab projectId={id} isRefresh={isRefresh} refreshPage={refreshPage} />
          </TabPane>
        }
        {
          checkAccess.getBudgetPlan && <TabPane
            tab={<FormattedMessage id={'pages.project.detail.tab.budget'} defaultMessage="Budget plan" />}
            key="6"
          >
            <BudgetPlanTab project={projectData} isPM={isPMOfProject}/>
          </TabPane>
        }
      </Tabs>
    </PageContainer>
  );
};
export default ProjectDetail;
