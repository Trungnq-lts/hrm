import React from 'react';
import { FormattedMessage } from 'umi';
import { Button } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-table';

export const configColumns = (pa: {
  onUpdate: (e: API.RoleListItem) => void;
  onDelete: (e: API.RoleListItem) => void;
  checkAccess: ACCESS.Check;
}): ProColumns<API.RoleListItem>[] => {
  const cols: ProColumns<API.RoleListItem>[] = [
    {
      title: (
        <FormattedMessage id="pages.searchTable.updateForm.role.nameLabel" defaultMessage="Tên" />
      ),
      dataIndex: 'name',
    },
    {
      title: (
        <FormattedMessage id="pages.searchTable.updateForm.role.codeLabel" defaultMessage="Mã số" />
      ),
      dataIndex: 'slug',
      valueType: 'textarea',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.role.parentLabel"
          defaultMessage="Quyền cha"
        />
      ),
      dataIndex: 'parent',
      render: (_, record: API.RoleListItem) => <>{record?.parent?.name || '-'}</>,
    },
    {
      title: (
        <FormattedMessage id="pages.searchTable.titleCreatedAt" defaultMessage="Created time" />
      ),
      sorter: true,
      search: false,
      dataIndex: 'updatedAt',
      valueType: 'dateTime',
      renderFormItem: (item, { defaultRender }) => {
        return defaultRender(item);
      },
    },
    {
      title: <FormattedMessage id="pages.searchTable.titleOption" defaultMessage="Operating" />,
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record: API.RoleListItem) => [
        <React.Fragment key="update">
          {pa.checkAccess.createUpdateRole && (
            <a
              onClick={() => {
                pa.onUpdate(record);
              }}
            >
              <FormattedMessage id="pages.searchTable.edit" defaultMessage="Edit" />
            </a>
          )}
        </React.Fragment>,
        <React.Fragment key="delete">
          {pa.checkAccess.deleteRole && record && record.isCanEdit && (
            <Button
              key="delete"
              onClick={() => {
                pa.onDelete(record);
              }}
              size="small"
              icon={<DeleteOutlined />}
              type="primary"
              danger
            >
              <FormattedMessage id="pages.searchTable.delete" defaultMessage="Xóa" />
            </Button>
          )}
        </React.Fragment>,
      ],
    },
  ];

  return cols;
};
