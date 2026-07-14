import { Space } from 'antd';
import React, { useEffect } from 'react';
import { useModel, SelectLang } from 'umi';
import { NotificationFilled } from '@ant-design/icons';
import Avatar from './AvatarDropdown';
import styles from './index.less';
import { getToken, setToken } from '@/utils/token';
import { parseInt } from 'lodash';
import moment from 'moment';
import { refreshToken } from '@/services/lotus/auth';
import { userNotification } from '@/services/lotus/user';
import NoticeIconView from '../NoticeIcon';
import { notification } from 'antd';

export type SiderTheme = 'light' | 'dark';

type NotificationType = 'success' | 'info' | 'warning' | 'error';

const GlobalHeaderRight: React.FC = () => {
  const { initialState } = useModel('@@initialState');

  useEffect(() => {
    const i = setInterval(async () => {
      const auth = getToken();

      if (auth.expiresAt) {
        const time = parseInt(`${auth.expiresAt}000`);
        const timeExpiresAt = moment(time);
        if (timeExpiresAt < moment()) {
          try {
            const auth = getToken();
            const data = await refreshToken({
              refreshToken: auth.refreshToken,
            });
            if (data.refreshToken && data.accessToken) {
              setToken(data);
            }
          } catch (e) { }
        }
      }
    }, 30000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    initialState?.socket.on('NOTIFICATION', (msg) => {
      openNotificationWithIcon('info', msg);
    });
  }, []);

  const openNotificationWithIcon = (type: NotificationType, msg?: { username: any; text: any; time: string }) => {
    notification[type]({
      message: 'Notification Title',
      description:`${msg?.text}`,
    });
    
  };

  const sendSocketEvent = async () => {
    await userNotification(initialState?.currentUser);
  };


  if (!initialState || !initialState.settings) {
    return null;
  }

  const { navTheme, layout } = initialState.settings;
  let className = styles.right;

  if ((navTheme === 'dark' && layout === 'top') || layout === 'mix') {
    className = `${styles.right}  ${styles.dark}`;
  }

  return (
    <Space className={className}>
      <NoticeIconView />
      <Avatar menu />
      <SelectLang className={styles.action} />
    </Space>
  );
};
export default GlobalHeaderRight;
