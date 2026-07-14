import React from 'react';
import type { ProColumns } from '@ant-design/pro-table';
import {
  EditOutlined,
  DeleteOutlined,
  FileSyncOutlined,
} from '@ant-design/icons';
import { FormattedMessage, Link } from 'umi';
import { ROUTES } from '@/consts/route';

export const configColumns = (pa: {
  onUpdate: (e: API.TicketListItem) => void;
  onDelete: (e: API.TicketListItem) => void;
  onHistory: (e: API.ProjectListItem) => void;
  checkAccess: ACCESS.Check;
  initialState: any;
  users: API.UserIdAndName[];
}): ProColumns<API.TicketListItem>[] => {

  const cols: ProColumns<API.TicketListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.ticket.management.table.code"
          defaultMessage="Số vé xe"
        />
      ),
      dataIndex: 'code',
    },
    {
      title: (
        <FormattedMessage
          id="pages.ticket.management.table.user"
          defaultMessage="Chủ sở hữu"
        />
      ),
      dataIndex: 'userId',
      render: (_, record) => {
        return record?.user ? <Link to={`${ROUTES.USER_DETAIL}${record?.userId}`}>{record?.user?.username}</Link> : '-';
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.ticket.management.table.licensePlates"
          defaultMessage="Biển số xe"
        />
      ),
      dataIndex: 'licensePlates',
    },
    {
      title: (
        <FormattedMessage
          id="pages.ticket.management.table.vehicle"
          defaultMessage="Hãng xe"
        />
      ),
      dataIndex: 'vehicle',
    },
    {
      title: (
        <FormattedMessage
          id="pages.ticket.management.table.model"
          defaultMessage="Loại xe"
        />
      ),
      dataIndex: 'model',
    },
    {
      title: (
        <FormattedMessage
          id="pages.ticket.management.table.color"
          defaultMessage="Màu sắc"
        />
      ),
      dataIndex: 'color',
    },
    {
      title: (
        <FormattedMessage
          id="pages.ticket.management.table.description"
          defaultMessage="Ghi chú"
        />
      ),
      dataIndex: 'description',
      hideInSearch: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.actionLabel"
          defaultMessage="Hành động"
        />
      ),
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record: API.TicketListItem) => [
        <React.Fragment key="update">
          <>
            {(pa?.checkAccess?.createTicket && pa?.checkAccess?.updateTicket) && (
              <div title={'Edit'}>
                <EditOutlined
                  style={{ color: '#13c2c2', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
                  }}
                />
              </div>
            )}
            {(pa?.checkAccess?.createTicket && pa?.checkAccess?.deleteTicket && record?.requestTicketPivot?.length === 0) && (
              <div title={'Delete'}>
                <DeleteOutlined
                  style={{ color: '#f5222d', fontSize: '25px' }}
                  onClick={() => {
                    pa.onDelete(record);
                  }}
                />
              </div>
            )}
            {pa?.checkAccess?.createProject && pa?.checkAccess?.updateProject && (
              <div title={'History'}>
                <FileSyncOutlined
                  style={{ color: '#f5222d', fontSize: '25px' }}
                  onClick={() => {
                    pa.onHistory(record);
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
