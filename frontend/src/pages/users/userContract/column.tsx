import React from 'react';
import type { ProColumns } from '@ant-design/pro-table';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { FormattedMessage } from 'umi';
import moment from 'moment';

export const configColumns = (pa: {
  onDelete: (e: API.ContractHistory) => void;
  onUpdate: (e: API.ContractHistory) => void;
  checkAccess: ACCESS.Check;
}): ProColumns<API.ContractHistory>[] => {
  const cols: ProColumns<API.ContractHistory>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.contractHistory.table.startAt"
          defaultMessage="Thời gian bắt đầu"
        />
      ),
      dataIndex: 'startAt',
      render: (_, value) => (value?.startAt ? moment(value?.startAt).format('DD-MM-YYYY') : '')
    },
    {
      title: (
        <FormattedMessage
          id="pages.contractHistory.table.endAt"
          defaultMessage="Thời gian bắt đầu"
        />
      ),
      dataIndex: 'endAt',
      render: (_, value) => {
        return (value?.endAt ? moment(value?.endAt).format('DD-MM-YYYY') : '');
        }

    },
    {
      title: (
        <FormattedMessage
          id="pages.contractHistory.table.status"
          defaultMessage="Status"
        />
      ),
      dataIndex: 'status',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.contractHistory.actionLabel"
          defaultMessage="Action"
        />
      ),
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record: API.Contract) => [
        <React.Fragment key="update">
          {pa?.checkAccess?.createUpdateUser && (
            <>
              <div title={'Edit'}>
                <EditOutlined
                  style={{ color: '#52c41a', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
                  }}
                />
              </div>
              {pa?.checkAccess?.createUpdateUser && !record?.users?.length && (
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
