import { message, notification } from 'antd';
import { useModel, useRequest } from 'umi';
import NoticeIcon from './NoticeIcon';
import styles from './index.less';
import { getNotices, getTotalUnreadNotice, readAllNotice } from '@/services/lotus/user';
import { useEffect } from 'react';
import { getToken } from '@/utils/token';
import webNotification from 'simple-web-notification';
import { useIntl } from 'umi';
import { parseJson } from '@/utils/json';

export type GlobalHeaderRightProps = {
  fetchingNotices?: boolean;
  onNoticeVisibleChange?: (visible: boolean) => void;
  onNoticeClear?: (tabName?: string) => void;
};

const NoticeIconView: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const { socket } = initialState || {};
  const { data, loading, run } = useRequest(getNotices);
  const { data: totalUnread, run: fetchUnread } = useRequest(getTotalUnreadNotice);
  const intl = useIntl();

  useEffect(() => {
    webNotification.requestPermission(function onRequest(granted:any) {
      if (granted) {
        console.log('Permission Granted.');
      } else {
        console.log('Permission Not Granted.');
      }
    });
    if (socket) {
      const authData = getToken();
      const token = authData.accessToken;
      socket.emit('auth', token)
      socket.on('notification', (item: API.NotificationItem) => {
        console.log('notification', item);
        const title = intl.formatMessage({
          id: item.title,
          defaultMessage: item.title,
        }, parseJson(item.data || ''));

        const body = intl.formatMessage({
          id: item.body,
          defaultMessage: item.body,
        }, parseJson(item.data || ''));

        webNotification.showNotification(title, {
          body,
          icon: '/images/beat-brick-icon.png',
          onClick: function onNotificationClicked() {
            console.log('Notification clicked.');
          },
          autoClose: 4000 //auto close the notification after 4 seconds (you can manually close it via hide function)
        });
        notification.success({
          message: title,
          description: body,
        })
        run();
        fetchUnread();
      });
    }
  }, [initialState])
  return (
    <NoticeIcon
      className={styles.action}
      count={totalUnread}
      onItemClick={(item) => {
      }}
      onClear={() => {}}
      loading={loading}
      clearText=""
      viewMoreText="Xem thêm"
      onViewMore={() => message.info('Click on view more')}
      clearClose
      onPopupVisibleChange={async (visible: boolean) => {
        if (visible) {
          await readAllNotice();
          fetchUnread();
        }
      }}
    >
      <NoticeIcon.Tab
        list={data || []}
        emptyText="Chưa có thông báo nào"
        showViewMore
      />
    </NoticeIcon>
  );
};

export default NoticeIconView;
