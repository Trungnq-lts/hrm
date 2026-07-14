import React from 'react';
import type { ProColumns } from '@ant-design/pro-table';
import { EditOutlined } from '@ant-design/icons';
import { FormattedMessage } from 'umi';

export const configColumns = (pa: {
  onUpdate: (e: API.AllocationListItem) => void;
  checkAccess: ACCESS.Check;
}): ProColumns<API.AllocationListItem>[] => {
  const cols: ProColumns<API.AllocationListItem>[] = [
    // search follow user id
    {
      title: (
        <FormattedMessage id="pages.allocations.table.username" defaultMessage="Tên nhân viên" />
      ),
      dataIndex: 'userId',
      render: (_, value) => {
        return value.userId;
      },
      hideInTable: true,
    },
    {
      title: (
        <FormattedMessage id="pages.allocations.table.username" defaultMessage="Tên nhân viên" />
      ),
      dataIndex: 'user',
      render: (_, value) => {
        return value.user?.username;
      },
      search: false,
    },
    {
      title: <FormattedMessage id="pages.allocations.table.project" defaultMessage="Dự án" />,
      dataIndex: 'title',
      render: (_, value) => value.project?.title,
      search: false,
    },
    {
      title: <FormattedMessage id="pages.allocations.table.project" defaultMessage="Dự án" />,
      dataIndex: 'projectId',
      render: (_, value) => value.projectId,
      hideInTable: true,
    },
    {
      title: <FormattedMessage id="pages.allocations.table.effort" defaultMessage="Effort" />,
      dataIndex: 'effort',
    },
    {
      title: <FormattedMessage id="pages.allocations.table.createAt" defaultMessage="Ngày Tạo" />,
      dataIndex: 'createAt',
      render: (_, value) => value.createAt,
      search: false,
    },
    {
      title: (
        <FormattedMessage id="pages.allocations.table.updatedAt" defaultMessage="Ngày Sửa đổi" />
      ),
      dataIndex: 'updatedAt',
      search: false,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.customer.actionLabel"
          defaultMessage="Hành động"
        />
      ),
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record: API.AllocationListItem) => [
        <React.Fragment key="update">
          {pa.checkAccess.createUpdateCustomer && (
            <>
              {pa.checkAccess.createUpdateCustomer && (
                <div title={'Edit'}>
                  <EditOutlined
                    style={{ color: '#52c41a', fontSize: '25px' }}
                    onClick={() => {
                      pa.onUpdate(record);
                    }}
                  />
                </div>
              )}
            </>
          )}
        </React.Fragment>,
      ],
    },
  ];

  return cols;
};
