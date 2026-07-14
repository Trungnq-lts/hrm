import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { ProColumns } from '@ant-design/pro-table';
import React from 'react';
import { FormattedMessage } from 'umi';

export const configColumns = (pa: {
  onUpdate: (e: API.RankListItem) => void;
  onDelete: (e: API.RankListItem) => void;
  checkAccess: ACCESS.Check;
}): ProColumns<API.RankListItem>[] => {
  const cols: ProColumns<API.RankListItem>[] = [
    {
      title: "Code",
      dataIndex: 'code',
    },
    {
      title: <FormattedMessage id="pages.user.rank.table.column.name" defaultMessage="Tên" />,
      dataIndex: 'name',
    },
    {
      title: <FormattedMessage id="pages.user.rank.table.column.rate" defaultMessage="Rate" />,
      dataIndex: 'rate',
    },
    {
      title: (
        <FormattedMessage id="pages.user.rank.table.column.actions" defaultMessage="Hành động" />
      ),
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record: API.RankListItem) => [
        <React.Fragment key="update">
          <>
            {pa?.checkAccess?.createUpdateRank && (
              <div title={'Edit'}>
                <EditOutlined
                  style={{ color: '#13c2c2', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
                  }}
                />
              </div>
            )}
            {pa?.checkAccess?.deleteRank && (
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
        </React.Fragment>,
      ],
    },
  ];

  return cols;
};
