import React from 'react';
import { FormattedMessage, Link, useModel } from 'umi';
import { Avatar, Switch, Tag, Tooltip } from 'antd';
import type { ProColumns } from '@ant-design/pro-table';
import moment from 'moment';
import { EditOutlined, FileSyncOutlined, SyncOutlined, UserOutlined } from '@ant-design/icons';
import { AccountAdmin } from '@/consts/user';
import { ROUTES } from '@/consts/route';
import styles from './index.styles.less';

export const configColumns = (pa: {
  onUpdate: (e: API.UserListItem) => void;
  onBan: (e: API.UserListItem, checked: boolean) => void;
  onReset: (e: API.UserListItem) => void;
  onResetOffDay: (e: API.UserListItem) => void;
  onBackup: (e: API.UserListItem) => void;
  checkAccess: ACCESS.Check;
  fetchDepartment: { value: string | undefined; label: string, companyName: string }[];
  fetchContract: { value: string | undefined; label: string, code: string }[];
  fetchUserOffToday: { id: string, username: string, reasonTitle: string }[];
  fetchDepartmentSearch: any;
  fetchUserName: {label: string, value: string }[];
}): ProColumns<API.UserListItem>[] => {

  const { initialState } = useModel('@@initialState');

  const online = <FormattedMessage
    id="pages.searchTable.updateForm.user.statusOnline"
    defaultMessage="Đang hoạt động"
  />
  const leaving = <FormattedMessage
    id="pages.searchTable.updateForm.user.statusOff"
    defaultMessage="Đang nghỉ"
  />
  const offline = <FormattedMessage
    id="pages.searchTable.updateForm.user.statusOffline"
    defaultMessage="Ngừng hoạt động"
  />

  const getAvatarURL = (username: string) => {
    return `${API_URL}/${username}/avatar/${username}.png`
  };

  const cols: ProColumns<API.UserListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.user.fullNameLabel"
          defaultMessage="Họ và tên"
        />
      ),
      dataIndex: 'fullname',
      render: (_, value) => {
        return <>
          <Avatar
            icon={<UserOutlined />}
            size="small"
            className={styles.avatar}
            src={getAvatarURL(value?.username || '')}
            alt="avatar"
          />
          <span>{value?.fullname }</span>
        </>
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.user.companyNameLabel"
          defaultMessage="Tên công ty"
        />
      ),
      dataIndex: 'companyName',
      render: (_, value) => {
        let rs = '';
        pa.fetchDepartment.map((item: { value: string | undefined; label: string, companyName: string }) => {
          if (item?.value === value?.departmentId) {
            rs = `${item?.companyName}`;
          }
        });
        return rs;
      },
      valueType: 'select',
      fieldProps: {
        showSearch: true,
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.user.onusLabel"
          defaultMessage="Phòng ban"
        />
      ),
      dataIndex: 'departmentId',
      render: (_, value) => {
        let rs = '';
        pa.fetchDepartment.map((item: { value: string | undefined; label: string, companyName: string }) => {
          if (item?.value === value?.departmentId) {
            rs = `${item?.label}`;
          }
        });
        return rs;
      },
      valueType: 'select',
      fieldProps: {
        showSearch: true,
      },
    },
    {
      valueType: 'select',
      fieldProps: {
        showSearch: true,
      },
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.user.usernameLabel"
          defaultMessage="UserName"
        />
      ),
      dataIndex: 'username',
      render: (_, record) => {
        return <Link to={`${ROUTES.USER_DETAIL}${record?.id}`}>{record?.username}</Link>;
      },
    },
    {
      title: 'Email',
      dataIndex: 'email',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.user.statusToday"
          defaultMessage="Trạng thái hiện tại"
        />
      ),
      width: 120,
      render: (_, record) => {
        let status: any;
        if (pa.fetchUserOffToday && pa.fetchUserOffToday.length > 0) {
          for (const v of pa.fetchUserOffToday) {
            if (record?.id === v?.id) {
              status = <div>
                <Tooltip placement="topRight" title={v?.reasonTitle}>
                  <Tag color={'warning'}>{leaving}</Tag>
                </Tooltip>
              </div>
              break;
            } else {
              status = <div>
                <Tooltip placement="topRight" title={online}>
                  <Tag color={'green'}>{online}</Tag>
                </Tooltip>
              </div>
            }
            if (!record?.isActive) {
              status =
                <Tooltip placement="top" title={offline}>
                  <Tag color={'red'}>{offline}</Tag>
                </Tooltip>
            }
          }
        } else {
          record?.isActive
            ? status = <div>
              <Tooltip placement="top" title={online}>
                <Tag color={'green'}>{online}</Tag>
              </Tooltip>
            </div>
            : status =
            <Tooltip placement="top" title={offline}>
              <Tag color={'red'}>{offline}</Tag>
            </Tooltip>
        }
        return status;
      },
      search: false,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.user.positionLabel"
          defaultMessage="Chức vụ"
        />
      ),
      dataIndex: 'position',
    },
    {
      search: false,
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.user.typeEmployee"
          defaultMessage="Loại nhân viên"
        />
      ),
      dataIndex: 'level',
    },
    {
      title: (
        <FormattedMessage id="pages.searchTable.updateForm.user.roleLabel" defaultMessage="Quyền" />
      ),
      dataIndex: 'role',
      render: (_, record) => <>{record?.role?.name || '-'}</>,
      valueType: 'select',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.user.statusLabel"
          defaultMessage="Trạng thái"
        />
      ),
      dataIndex: 'isActive',
      valueType: 'select',
      render: (_, record: API.UserListItem) => (
        <>
          {(
            <Switch
              disabled={!pa.checkAccess?.createUpdateUser}
              checked={record.isActive}
              onChange={(checked: boolean) => {
                pa.onBan(record, checked);
              }}
            />
          )}
        </>
      ),
    },
    {
      title: (
        <FormattedMessage id="pages.searchTable.startWorkDay" defaultMessage="Day start work" />
      ),
      dataIndex: 'startWorkDay',
      valueType: 'dateMonth',
      render: (_, value) =>
        value?.startWorkDay ? moment(value.startWorkDay as string).format('DD-MM-YYYY') : '',
    },
    {
      title: (
        <FormattedMessage id="pages.searchTable.updateForm.user.birthdayLabel" defaultMessage="Birthday" />
      ),
      dataIndex: 'birthday',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
      },
      hideInTable: true,
    },
    {
      title: <FormattedMessage id="pages.searchTable.titleOption" defaultMessage="Operating" />,
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record: API.UserListItem) => [
        <React.Fragment key="update">
          {pa.checkAccess.createUpdateUser && (
            <>
              <div title={'Edit'}>
                <EditOutlined
                  style={{ color: '#52c41a', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
                  }}
                />
              </div>
              <div title='Reset password'>
                <SyncOutlined
                  style={{ color: '#f5222d', fontSize: '25px' }}
                  onClick={() => {
                    pa.onReset(record);
                  }}
                />
              </div>
              {pa.checkAccess.resetOffDay && (initialState?.currentUser?.username === AccountAdmin) && (
              <div title='Backup offDays'>
                <FileSyncOutlined
                  style={{ color: '#f5222d', fontSize: '25px' }}
                  onClick={() => {
                    pa.onBackup(record);
                  }}
                />
              </div>
              )}
            </>
          )}
        </React.Fragment>
      ],
      hideInTable: !pa.checkAccess.createUpdateUser
    }
  ];
  return cols;
};
