import { TimekeepingErrorReasonLabel, TimekeepingErrorStatus, TimekeepingErrorStatusSelect, TimekeepingErrorTimeType, TimekeepingErrorTypeSelect } from '@/consts/timekeeping-error';
import { CheckOutlined, CloseOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-table';
import { Table } from 'antd';
import moment from 'moment';
import React from 'react';
import { FormattedMessage, useIntl } from 'umi';
import styles from '../index.style.less';
import { DATE_TIME_FORMAT, DEFAULT_HOUR } from '@/consts/report';
export const configRequestColumns = (pa: {
  checkAccess: ACCESS.Check;
  onUpdate: (e: API.TimeKeepingErrorListItem) => void;
  onConfirm: (e: API.TimeKeepingErrorListItem, type: String) => void;
  onDelete: (e: API.TimeKeepingErrorListItem) => void;
  currentUser: API.CurrentUser | undefined;
  departments: any;
  isDisableActionUpdate:boolean;
  isDisableActionUpdateReason:boolean;
}): ProColumns<API.TimeKeepingErrorListItem>[] => {
  const intl = useIntl();
  const titleExplanation = intl.formatMessage({ id: 'pages.searchTable.timekeeping.explanation', defaultMessage: 'Giải trình' });
  const titleConfirm = intl.formatMessage({ id: 'pages.searchTable.timekeeping.confirm', defaultMessage: 'Chấp nhận' });
  const titleReject = intl.formatMessage({ id: 'pages.searchTable.timekeeping.reject', defaultMessage: 'Từ chối' });
  const titleDelete = intl.formatMessage({ id: 'pages.searchTable.timekeeping.delete', defaultMessage: 'Xóa' });
  const isManager = pa?.checkAccess?.confirmTimekeepingErrorManagement && !pa?.checkAccess?.updateAllReasonTimekeepingError;
  const isAdmin = pa?.checkAccess?.updateAllReasonTimekeepingError;

  const dataColor = [
    {
      color: styles.ignoreColor,
      status: TimekeepingErrorStatus.IGNORE,
    },
    {
      color: styles.pendingColor,
      status: TimekeepingErrorStatus.PENDING,
    },
    {
      color: styles.confirmColor,
      status: TimekeepingErrorStatus.CONFIRM,
    },
    {
      color: styles.rejectColor,
      status: TimekeepingErrorStatus.REJECTED,
    },
    {
      color: styles.recordColor,
      status: TimekeepingErrorStatus.RECORD,
    },
  ];

  const getStatusText = (status: string) => {
    return intl.formatMessage({ id: `pages.searchTable.timekeeping.status.${status}`, defaultMessage: status })
  }

  let errorTimeType = new Map();
  for (const value of TimekeepingErrorTimeType) {
    errorTimeType.set(`${value?.errorType}`, value?.timeType)
  }
  let errorTimeKeepingTypeSelect = new Map();
  for (const item of TimekeepingErrorTypeSelect) {
    errorTimeKeepingTypeSelect.set(`${item?.value}`, { text: item?.text, status: item?.status })
  }
  let errorTimeKeepingStatusSelect = new Map();
  for (const item of TimekeepingErrorStatusSelect) {
    errorTimeKeepingStatusSelect.set(`${item?.value}`, { text: getStatusText(item?.text), status: item?.status })
  }
  let errorTimeKeepingReasonSelect = new Map();
  for (const item of TimekeepingErrorReasonLabel) {
    errorTimeKeepingReasonSelect.set(`${item?.value}`, { text: item?.label, status: item?.value })
  }
  let departmentMap = new Map();
  if (pa?.departments && pa?.departments.length > 0) {
    for (const v of pa?.departments) {
      departmentMap.set(`${v?.id}`, { text: `${v?.code} (${v?.company?.code})`, status: v?.code });
    }
  }

  const cols: ProColumns<API.TimeKeepingErrorListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.account"
          defaultMessage="Tên đăng nhập"
        />
      ),
      dataIndex: 'username',
      hideInSearch: !(isManager || isAdmin),
    },
    {
      title: (
        <FormattedMessage
        id="pages.searchTable.timekeeping.errorType"
        defaultMessage="Loại lỗi"
        />
        ),
        dataIndex: 'type',
        valueType: 'select',
        filters:true,
        onFilter:true,
        valueEnum: errorTimeKeepingTypeSelect
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.time"
          defaultMessage="Thời gian"
        />
      ),
      valueType: 'dateMonth',
      dataIndex: 'time',
      initialValue: moment(new Date()).format('yyyy-MM'),
      render: (_, value) =>
       value && value?.time ? moment(value.time).format(errorTimeType.get(value?.type)) : '-',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.manager"
          defaultMessage="Manager"
        />
      ),
      dataIndex: 'manager',
      hideInSearch: !isAdmin,
      render: (_, record) => record && record?.user ? record?.user?.manager : '-',
    },
    {
      title: (
        <FormattedMessage
          id='pages.searchTable.updateForm.user.onusLabel'
          defaultMessage='Phòng ban'
        />
      ),
      dataIndex: 'department',
      hideInTable: !isAdmin,
      hideInSearch: !isAdmin,
      valueType: 'select',
      valueEnum: departmentMap,
      render: (_,record) => {
        return record?.user?.department?.id ? departmentMap.get(record?.user.department?.id)?.text : '-';
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.reason"
          defaultMessage="Lý do"
          />
          ),
          dataIndex: 'reason',
          valueType:'select',
          hideInSearch: true,
          valueEnum:errorTimeKeepingReasonSelect,
        },
        {
          title: (
            <FormattedMessage
            id="pages.searchTable.timekeeping.content"
            defaultMessage="Nội dung"
            />
            ),
            dataIndex: 'content',
            hideInSearch: true,
            render: (text, record) => (
              <div style={{ wordWrap: 'break-word', wordBreak: 'break-word' }}>
          {record?.content ?? '-'}
        </div>
      ),
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.leaderConfirm"
          defaultMessage="Leader Confirm"
        />
      ),
      dataIndex: 'leaderConfirm',
      valueEnum: errorTimeKeepingStatusSelect,
      render: (_, record) => (
        <div className={dataColor.find((o) => o?.status === record?.leaderConfirm)?.color}> {record?.leaderConfirm ? getStatusText(record?.leaderConfirm) : '-'} </div>
      ),
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.createdAt"
          defaultMessage="Thời gian gửi yêu cầu"
        />
      ),
      dataIndex: 'requestTime',
      search: false,
      hideInTable:!pa?.checkAccess?.exportExcelTimekeepingError,
      render:(_,value) => (value?.requestTime ? moment(value?.requestTime).format(DATE_TIME_FORMAT) : '')
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.updatedAt"
          defaultMessage="Thời gian được confirm"
        />
      ),
      dataIndex: 'updatedAt',
      search: false,
      hideInTable:!pa?.checkAccess?.exportExcelTimekeepingError,
      render:(_,value) => ((value?.updatedAt && value?.leaderConfirm && [TimekeepingErrorStatus.CONFIRM.toString(),TimekeepingErrorStatus.REJECTED.toString()].includes(value?.leaderConfirm) ) ? moment(value?.updatedAt).add(DEFAULT_HOUR,'hour').format(DATE_TIME_FORMAT) : '')
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.actionLabel"
          defaultMessage="Hành động"
        />
      ),
      dataIndex: 'option',
      valueType: 'option',
      hideInTable:pa.isDisableActionUpdate,
      render: (_, record: API.TimeKeepingErrorListItem) => [
        <React.Fragment key="update">
          {!pa.isDisableActionUpdateReason &&
          <div title={titleExplanation}>
            <EditOutlined
              className={styles.iconUpdateWorkDay}
              onClick={() => {
                pa.onUpdate(record)
              }}
            />
          </div>
          }
          {(record?.leaderConfirm === TimekeepingErrorStatus.PENDING && pa?.checkAccess?.confirmTimekeepingErrorManagement && record?.userId !== pa?.currentUser?.id && !pa.isDisableActionUpdate) && (
            <>
              <div title={titleConfirm}>
                <CheckOutlined
                  className={styles.iconConfirm}
                  onClick={() => {
                    pa.onConfirm(record, TimekeepingErrorStatus.CONFIRM);
                  }}
                />
              </div>
              <div title={titleReject}>
                <CloseOutlined
                  className={styles.iconReject}
                  onClick={() => {
                    pa.onConfirm(record, TimekeepingErrorStatus.REJECTED);
                  }}
                />
              </div>
            </>
          )}
          {
            pa.checkAccess.deleteTimekeepingError
            && <div title={titleDelete}>
              <DeleteOutlined
                className={styles.iconDelete}
                onClick={() => {
                  pa.onDelete(record);
                }}
              />
            </div>
          }

        </React.Fragment>
        ,
      ]
    },
    Table.SELECTION_COLUMN,
  ];
  return cols;
};