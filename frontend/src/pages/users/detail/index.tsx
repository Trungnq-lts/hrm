import { getUserById } from '@/services/lotus/user';
import TabPane from '@ant-design/pro-card/lib/components/TabPane';
import { PageContainer } from '@ant-design/pro-layout';
import { Tabs } from 'antd';
import React, { useEffect, useState } from 'react';
import { FormattedMessage, useIntl, useParams } from 'umi';
import StatusHistory from './components/StatusHistory';
import DataDay from './components/DataDay';
import DetaiInfolUser from './components/UserDetail';
import UserWorkingHourTable from './components/UserWorkingHourTable';
export type Params = {
  id: string;
};

const UserDetail: React.FC = () => {
  const [activeTab, setActiveTabs] = useState('1');
  const id = useParams<Params>().id;
  const [user, setUser] = useState<API.UserListItem>();

  useEffect(() => {
    getUserById(id).then((data) => {
      setUser(data);
    });
  }, [id]);

  const intl = useIntl();

  return (
    <PageContainer
      header={{
        title: intl.formatMessage(
          { id: 'menu.user.DetailShowName', defaultMessage: 'User info {username}' },
          { username: user?.username ?? '' },
        ),
      }}>
      <Tabs
        style={{ background: '#ffff', minHeight: '72vh' }}
        onChange={(key) => setActiveTabs(key)}
        defaultActiveKey={activeTab}
        type="card">
        <TabPane
          tab={
            <FormattedMessage
              id={'pages.user.details.history.contract.title'}
              defaultMessage="Hợp đồng nhân viên"
            />
          }
          key="1">
          <StatusHistory user={user || {}} />
        </TabPane>
        <TabPane
          tab={
            <FormattedMessage
              id={'pages.user.details.data.day'}
              defaultMessage="Thông tin chi tiết"
            />
          }
          key="2">
          <DataDay user={user || {}} />
          <DetaiInfolUser user={user || {}} />
        </TabPane>
        <TabPane
          tab={
            <FormattedMessage
              id={'pages.user.details.data.userWorkingHour'}
              defaultMessage="Khung giờ làm việc"
            />
          }
          key="3">
          <UserWorkingHourTable user={user || {}} />
        </TabPane>
      </Tabs>
    </PageContainer>
  );
};

export default UserDetail;
