import React from 'react';
import type { ProColumns } from '@ant-design/pro-table';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { FormattedMessage } from 'umi';

export const configColumns = (pa: {
  onDelete: (e: API.Contract) => void;
  onUpdate: (e: API.Contract) => void;
  checkAccess: ACCESS.Check;
}): ProColumns<API.Contract>[] => {
  const cols: ProColumns<API.Contract>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.contract.table.code"
          defaultMessage="Mã số"
        />
      ),
      dataIndex: 'code',
    },
    {
      title: (
        <FormattedMessage
          id="pages.contract.table.name"
          defaultMessage="Tên hợp đồng"
        />
      ),
      dataIndex: 'name',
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
      render: (_, record: API.Contract) => [
        <React.Fragment key="update">
          {pa.checkAccess?.createUpdateContract && (
            <>
              <div title={'Edit'}>
                <EditOutlined
                  style={{ color: '#52c41a', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
                  }}
                />
              </div>
              {pa.checkAccess?.deleteContract && !record.users?.length && (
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
