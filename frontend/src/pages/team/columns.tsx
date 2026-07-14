import React from 'react';
import type { ProColumns } from '@ant-design/pro-table';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { FormattedMessage } from 'umi';

export const configColumns = (pa: {
  onDelete: (e: API.TeamItem) => void;
  onUpdate: (e: API.TeamItem) => void;
  checkAccess: ACCESS.Check;
  values?: Partial<API.TeamItem> | undefined;
}): ProColumns<API.TeamItem>[] => {
  const cols: ProColumns<API.TeamItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.team.table.nameCompany"
          defaultMessage="Tên công ty"
        />
      ),
      dataIndex: 'companyId',
      render:(_,record)=> record.company
    },
    {
      title: (
        <FormattedMessage
          id="pages.department.table.name"
          defaultMessage="Tên phòng ban"
        />
      ),
      dataIndex: 'departmentId',
      render:(_,record)=> record.department
    },
    {
      title: (
        <FormattedMessage
          id="pages.team.table.name"
          defaultMessage="Tên bộ phận"
        />
      ),
      dataIndex: 'name',
    },
    {
      title: (
        <FormattedMessage
          id="pages.team.table.title"
          defaultMessage="Chức danh"
        />
      ),
      dataIndex: 'title',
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
      render: (_, record: API.TeamItem) => [
        <React.Fragment key="update">
          {pa.checkAccess.createUpdateDepartment && (
            <>
              <div title={'Edit'}>
                <EditOutlined
                  style={{ color: '#52c41a', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
                  }}
                />
              </div>
              {pa.checkAccess.deleteDepartment && (
                <div title={'Delete'}>
                  <DeleteOutlined
                    style={{ color: '#f5222d', fontSize: '25px' }}
                    onClick={() => {
                      pa.onDelete(record);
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
