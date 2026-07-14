import { ReasonLeaveCodes } from '@/consts/reason';
import { requestStatus } from '@/consts/request';
import type { ProColumns } from '@ant-design/pro-table';

import { FormattedMessage } from 'umi';
import style from '../style.less';

export const configColumns = (pa: {
  onApprove: (e: API.RequestListItem, type: any) => void;
  onReview: (e: API.RequestListItem, type: String, checked: boolean) => void;
  onDelete: (e: API.RequestListItem) => void;
  listRequest: API.RequestID[];
  checkAccess: ACCESS.Check;
}): ProColumns<API.RequestListItem>[] => {

  const data = [
    {
      color: style.pendingColor,
      status: requestStatus.PENDING,
    },
    {
      color: style.approveColor,
      status: requestStatus.APPROVED,
    },
    {
      color: style.rejectColor,
      status: requestStatus.REJECTED,
    },
    {
      color: style.reviewedColor,
      status: requestStatus.REVIEWED,
    },
  ];

  const checkSpecialLeave = (reason: any) => {
    return typeof reason === 'string' && [
      ReasonLeaveCodes.SICK_LEAVE,
      ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE,
      ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE,
      ReasonLeaveCodes.MATERNITY_LEAVE].includes(reason)
  };

  const cols: ProColumns<API.RequestListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.user.fullNameLabel"
          defaultMessage="Họ và tên"
        />
      ),
      dataIndex: 'username',
      render: (_, value) => {
        return (value?.user?.fullname)
      },
    },
   
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.projectLabel"
          defaultMessage="Dự án"
        />
      ),
      dataIndex: 'project',
      render: (_, value) => value?.project?.title,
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
      initialValue:requestStatus.PENDING,
      filters: true,
      onFilter: true,
      valueEnum: {
        PENDING: {
          text: requestStatus.PENDING,
          status: requestStatus.PENDING,
        },
        APPROVED: {
          text: requestStatus.APPROVED,
          status: requestStatus.APPROVED,
        },
        REJECTED: {
          text: requestStatus.REJECTED,
          status: requestStatus.REJECTED,
        },
        REVIEWED: {
          text: requestStatus.REVIEWED,
          status: requestStatus.REVIEWED,
        },
      },
      render: (_, record) => (
        <div className={data.find((o) => o.status === record.status)?.color}> {record.status} </div>
      ),
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.typeLabel"
          defaultMessage="Type"
        />
      ),
      dataIndex: 'reason',
      render: (_, value) => value.reason?.title,
      valueType: 'select',
      search: false,
    },

  ];

  return cols;
};
