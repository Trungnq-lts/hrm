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
          id="pages.department.table.no"
          defaultMessage="STT"
        />
      ),
      render:(_,__,index)=>index+1,
      search:false
    },
    {
      title: (
        <FormattedMessage
          id="pages.department.table.code"
          defaultMessage="Mã số"
        />
      ),
      dataIndex: 'code',
    },
    {
      title: (
        <FormattedMessage
          id="pages.department.table.name"
          defaultMessage="Tên phòng ban"
        />
      ),
      dataIndex: 'name',
    },
    {
      title: (
        <FormattedMessage
          id="pages.department.table.nameCompany"
          defaultMessage="Tên công ty"
        />
      ),
      dataIndex: 'company',
      render:(_,record)=> record.company?.name
    },
    {
      title: (
        <FormattedMessage
          id="pages.department.table.numberEmployees"
          defaultMessage="Số lượng nhân viên"
        />
      ),
      search: false,
      dataIndex:'totalEmployee' 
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
              {pa.checkAccess.deleteDepartment && record.users?.length === 0 && (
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
