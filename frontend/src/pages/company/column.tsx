import React from 'react';
import type { ProColumns } from '@ant-design/pro-table';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { FormattedMessage } from 'umi';

export const configColumns = (pa: {
  onDelete: (e: API.Department) => void;
  onUpdate: (e: API.Department) => void;
  checkAccess: ACCESS.Check;
  fetchTotalEmployee: any;
}): ProColumns<API.Department>[] => {
  const cols: ProColumns<API.Department>[] = [
   
    {
      title: (
        <FormattedMessage
          id="pages.company.table.code"
          defaultMessage="Mã số"
        />
      ),
      dataIndex: 'code',
      search: false,
    },
    {
      title: (
        <FormattedMessage
          id="pages.company.table.name"
          defaultMessage="Tên công ty"
        />
      ),
      dataIndex: 'name',
      search: false,
    },
    {
      title: (
        <FormattedMessage
          id="pages.company.table.numberEmployees"
          defaultMessage="Số lượng nhân viên chính thức"
        />
      ),
      dataIndex:'EMP'
      },
      {
        title: (
          <FormattedMessage
            id="pages.company.table.numberHDTV"
            defaultMessage="Số lượng nhân viên thử việc"
          />
        ),
        dataIndex:'HDTV'
        },
        {
          title: (
            <FormattedMessage
              id="pages.company.table.numberCON"
              defaultMessage="Số lượng cộng tác viên"
            />
          ),
          dataIndex:'CON'
          },
    {
    title: (
      <FormattedMessage
        id="pages.company.table.numberEmployees"
        defaultMessage="Số lượng nhân viên"
      />
    ),
    dataIndex:'numberUsers'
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
      render: (_, record: API.Department) => [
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
              {pa.checkAccess.deleteDepartment && !record.users?.length && (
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
