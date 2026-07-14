import React, { useState, useRef, useLayoutEffect } from 'react';
import { GridContent } from '@ant-design/pro-layout';
import { Menu, Skeleton } from 'antd';
import { useIntl, useModel } from 'umi';
import BaseView from './components/base';
import styles from './style.less';
import PasswordView from './components/password';
import PasswordBackupView from './components/PasswordBackup';

const { Item } = Menu;

type SettingsStateKeys = 'base' | 'changePassword' | 'backupPassword';
type SettingsState = {
  mode: 'inline' | 'horizontal';
  selectKey: SettingsStateKeys;
};

const Settings: React.FC = () => {
  const intl = useIntl();
  const { initialState } = useModel('@@initialState');
  if (!initialState) {
    return <Skeleton active />;
  }

  const { currentUser } = initialState;
  
  if (!currentUser || !currentUser.username) {
    return <Skeleton active />;
  }
  const menuMap: Record<string, React.ReactNode> = {
    base: intl.formatMessage({
      id: 'pages.account.tab.info',
      defaultMessage: 'Thông tin chung',
    }),
    changePassword: intl.formatMessage({
      id: 'pages.account.tab.changePassword',
      defaultMessage: 'Thay đổi mật khẩu',
    }),
    // backupPassword: intl.formatMessage({
    //   id: 'pages.account.tab.backupPassword',
    //   defaultMessage: 'Mật khẩu dự phòng',
    // }),
  };

  if (currentUser.isUseBackupPassword) {
    menuMap.backupPassword = intl.formatMessage({
      id: 'pages.account.tab.backupPassword',
      defaultMessage: 'Mật khẩu dự phòng',
    });
  }

  const [initConfig, setInitConfig] = useState<SettingsState>({
    mode: 'inline',
    selectKey: 'base',
  });
  const dom = useRef<HTMLDivElement>();

  const resize = () => {
    requestAnimationFrame(() => {
      if (!dom.current) {
        return;
      }
      let mode: 'inline' | 'horizontal' = 'inline';
      const { offsetWidth } = dom.current;
      if (dom.current.offsetWidth < 641 && offsetWidth > 400) {
        mode = 'horizontal';
      }
      if (window.innerWidth < 768 && offsetWidth > 400) {
        mode = 'horizontal';
      }
      setInitConfig({ ...initConfig, mode: mode as SettingsState['mode'] });
    });
  };

  useLayoutEffect(() => {
    if (dom.current) {
      window.addEventListener('resize', resize);
      resize();
    }
    return () => {
      window.removeEventListener('resize', resize);
    };
  }, [dom.current]);

  const getMenu = () => {
    return Object.keys(menuMap).map((item) => <Item key={item}>{menuMap[item]}</Item>);
  };

  const renderChildren = () => {
    const { selectKey } = initConfig;
    switch (selectKey) {
      case 'base':
        return <BaseView />;
      case 'changePassword':
        return <PasswordView />;
      case 'backupPassword':
        return <PasswordBackupView />;
      default:
        return null;
    }
  };

  return (
    <GridContent>
      <div
        className={styles.main}
        ref={(ref) => {
          if (ref) {
            dom.current = ref;
          }
        }}
      >
        <div className={styles.leftMenu}>
          <Menu
            mode={initConfig.mode}
            selectedKeys={[initConfig.selectKey]}
            onClick={({ key }) => {
              setInitConfig({
                ...initConfig,
                selectKey: key as SettingsStateKeys,
              });
            }}
          >
            {getMenu()}
          </Menu>
        </div>
        <div className={styles.right}>
          {renderChildren()}
        </div>
      </div>
    </GridContent>
  );
};
export default Settings;
