import { listRequestTicketStatus, requestTicketStatus } from '@/consts/ticket-request';
import { CheckOutlined, CloseOutlined, InfoCircleOutlined } from '@ant-design/icons';

import type { ProColumns } from '@ant-design/pro-table';
import { FormattedMessage, Link } from 'umi';
import styles from './return.less';
import { ROUTES } from '@/consts/route';

interface Params {
  onApprove: (e: API.RequestTicketListItem, type: any) => void;
  onUpdate: (e: API.RequestTicketListItem) => void;
  onDelete: (e: API.RequestTicketListItem) => void;
  checkAccess: ACCESS.Check;
  currentUser: API.CurrentUser | undefined;
}
export const configColumns = ({ onApprove, onUpdate, onDelete, checkAccess, currentUser }: Params) => {
  const data = [
    {
      color: styles.pendingColor,
      status: requestTicketStatus.PENDING,
    },
    {
      color: styles.approveColor,
      status: requestTicketStatus.APPROVED,
    },
    {
      color: styles.rejectColor,
      status: requestTicketStatus.REJECTED,
    },
  ];
  const requestTicketStatusMap = new Map();
  if (listRequestTicketStatus && listRequestTicketStatus.length > 0) {
    for (const v of listRequestTicketStatus) {
      requestTicketStatusMap.set(`${v?.key}`, { text: v?.text, status: v?.status })
    }
  }

  const cols: ProColumns<API.RequestTicketListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.ticket.management.table.user"
          defaultMessage="Tên đăng nhập"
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
          id="pages.ticket.management.table.fullname"
          defaultMessage="Họ và tên"
        />
      ),
      dataIndex: 'userId',
      render: (_, value) => value?.user?.fullname,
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
          id="pages.ticket.management.table.licensePlates"
          defaultMessage="Biển số xe"
        />
      ),
      dataIndex: 'licensePlates',
    },
    {
      title: (
        <FormattedMessage
          id="pages.ticket.management.table.description"
          defaultMessage="Ghi chú"
        />
      ),
      dataIndex: 'description',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.statusLabel"
          defaultMessage="Trạng thái"
        />
      ),
      dataIndex: 'status',
      valueType: 'select',
      onFilter: true,
      render: (_, record) => (
        <div className={data.find((o) => o.status === record.status)?.color}> {record.status} </div>
      ),
      initialValue: requestTicketStatus.PENDING,
      valueEnum: requestTicketStatusMap
    },
    {
      title: (
        <FormattedMessage
          id="pages.ticket.provide.action"
          defaultMessage="Hành động"
        />
      ),
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record: API.RequestTicketListItem) => {
        return [
          <>
            {checkAccess.createTicket && (
              <>
                <div title="Detail">
                  <InfoCircleOutlined
                    className={styles.iconInfo}
                    onClick={() => {
                      onUpdate(record);
                    }}
                  />
                </div>
                {(record?.status === requestTicketStatus.PENDING
                )
                  && (
                    <>
                      {record?.user?.id !== currentUser?.id
                        && (
                          <div title="Approve">
                            <CheckOutlined
                              className={styles.iconApprove}
                              onClick={() => {
                                onApprove(record, requestTicketStatus.APPROVED);
                              }}
                            />
                          </div>
                        )
                      }

                      {(
                        <div title="Reject">
                          <CloseOutlined
                            className={styles.iconReject}
                            onClick={() => {
                              onApprove(record, requestTicketStatus.REJECTED);
                            }}
                          />
                        </div>
                      )}
                    </>
                  )}
              </>
            )}
          </>
        ]
      }
    },

  ];

  return cols;
};
