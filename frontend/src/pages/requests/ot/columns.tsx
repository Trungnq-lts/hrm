import React from 'react';
import { Table } from 'antd';
import type { ProColumns } from '@ant-design/pro-table';
import { InfoCircleOutlined, CheckOutlined, CloseOutlined, EditOutlined, CheckCircleOutlined} from '@ant-design/icons';
import { FormattedMessage, useIntl } from 'umi';
import { requestStatus } from '@/consts/request';
import styles from './leave.less';
import moment from 'moment';
import { DATE_FORMAT_TIME_OT, DATE_TIME_FORMAT, DEFAULT_HOUR } from '@/consts/report';
import { formItemRule } from '@/utils/rules';
import { regexTextBox } from '@/consts/error';
export const configColumns = (pa: {
  onApprove: (e: API.RequestListItem, type: String) => void;
  onReview: (e: API.RequestListItem, type: String) => void;
  onUpdate: (e: API.RequestListItem) => void;
  onInfo: (e: API.RequestListItem) => void;
  listRequest: API.RequestID[];
  checkAccess: ACCESS.Check;
  fetchProjects: any,
  currentUser: API.CurrentUser | undefined;
  reasons: any;
  users: any;
}): ProColumns<API.RequestListItem>[] => {

  const intl = useIntl();

  const data = [
    {
      color: styles.pendingColor,
      status: requestStatus.PENDING,
    },
    {
      color: styles.approveColor,
      status: requestStatus.APPROVED,
    },
    {
      color: styles.rejectColor,
      status: requestStatus.REJECTED,
    },
    {
      color: styles.reviewedColor,
      status: requestStatus.REVIEWED,
    },

  ];

  const cols: ProColumns<API.RequestListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.usernameLabel"
          defaultMessage="Tài khoản"
        />
      ),
      disable: true,
      dataIndex: 'user',
      render: (_, value) => value.user?.username,
      formItemProps: {
        rules: [
          formItemRule.pattern(intl, 'error.check special input ot character', regexTextBox),
          formItemRule.maxLength(intl, 255)
        ],
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.projectLabel"
          defaultMessage="Dự án"
        />
      ),
      dataIndex: 'project',
      render: (_, value) => value.project?.title,
      valueType: 'select',
      fieldProps: {
        showSearch: true,
      },
    },
    {
      disable: true,
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.leaderLabel"
          defaultMessage="Quản lý dự án"
        />
      ),
      dataIndex: 'conformer',
      render: (_, value) => value.conformer?.username,
      valueType: 'select',
      fieldProps: {
        showSearch: true,
      }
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
      filters: true,
      onFilter: true,
      render: (_, record) => (
        <div className={data.find((o) => o?.status === record?.status)?.color}> {record?.status} </div>
      ),
      initialValue: pa.checkAccess.approveLeaveRequestSpecialOrOt ? requestStatus.REVIEWED : null,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.typeLabel"
          defaultMessage="Type"
        />
      ),
      dataIndex: 'reasonId',
      valueType: 'select',
      filters: true,
      onFilter: true,
      render: (_, value) => `${value.reason?.title} - ${value.reason?.content}`,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.startTimeLabel"
          defaultMessage="Thời gian bắt đầu"
        />
      ),
      dataIndex: 'startAt',
      valueType: 'dateMonth',
      render: (_, record) => { return moment(record?.startAt?.toString()).format(DATE_FORMAT_TIME_OT) }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.endTimeLabel"
          defaultMessage="Thời gian kết thúc"
        />
      ),
      search: false,
      render: (_, record) => { return moment(record?.endAt?.toString()).format(DATE_FORMAT_TIME_OT) }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.hourLabel"
          defaultMessage="Số tiếng"
        />
      ),
      dataIndex: 'hours',
      search: false,
      render: (_, record) => { return record?.hours ? parseFloat(record?.hours?.toFixed(4)) : '-' }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.workDaysLabel"
          defaultMessage="Số công"
        />
      ),
      dataIndex: 'days',
      search: false,
      render: (_, record) => { return record?.days ? parseFloat(record?.days?.toFixed(4)) : '-' }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.createdAt"
          defaultMessage="Thời gian gửi yêu cầu"
        />
      ),
      dataIndex: 'createdAt',
      search: false,
      hideInTable:!pa?.checkAccess?.exportExcelTimekeepingError,
      render:(_,value) => (value?.createdAt ? moment(value?.createdAt).add(DEFAULT_HOUR,'hour').format(DATE_TIME_FORMAT) : '')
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
      render:(_,value) => ((value?.updatedAt && value?.status && [requestStatus.APPROVED,requestStatus.REJECTED].includes(value?.status) ) ? moment(value?.updatedAt).add(DEFAULT_HOUR,'hour').format(DATE_TIME_FORMAT) : '')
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
      render: (_, record: API.RequestListItem) => [
        <React.Fragment key="update">
          {pa.checkAccess.createRequest && (
            <>
              <div title="Detail">
                <InfoCircleOutlined
                  className={styles.iconInfo}
                  onClick={() => {
                    if (pa?.checkAccess?.timekeeping) {
                      pa.onInfo(record);
                    } else {
                      pa.onUpdate(record);
                    }
                  }}
                />
              </div>
              {(record?.status === requestStatus.REVIEWED
                || record?.status === requestStatus.PENDING
              )
                && (
                  <>
                    {
                      pa.checkAccess.approveLeaveRequestSpecialOrOt && record?.user?.id !== pa?.currentUser?.id
                      && (
                        <div title="Approve">
                          <CheckOutlined
                            className={styles.iconApprove}
                            onClick={() => {
                              pa.onApprove(record, requestStatus.APPROVED);
                            }}
                          />
                        </div>
                      )
                    }
                  {
                    (record?.status === requestStatus.PENDING && pa?.checkAccess.reviewRequest && !pa.checkAccess.approveLeaveRequestSpecialOrOt && record?.user?.id !== pa?.currentUser?.id)
                    && (
                      <div title="Review">
                        <CheckCircleOutlined
                          className={styles.iconReview}
                          onClick={() => {
                            pa.onReview(record, requestStatus.REVIEWED);
                          }}
                        />
                      </div>
                    )
                  }

                    {
                      pa.checkAccess.rejectLeaveRequestSpecialOrOt
                      && (
                        <div title="Reject">
                          <CloseOutlined
                            className={styles.iconReject}
                            onClick={() => {
                              pa.onApprove(record, requestStatus.REJECTED);
                            }}
                          />
                        </div>
                      )}

                    {
                      pa.checkAccess.rejectLeaveRequestSpecialOrOt 
                      && (
                        <div>
                          <EditOutlined 
                          className={styles.iconUpdateWorkDay}
                          onClick = {()=>{
                            pa.onApprove(record,requestStatus.REQUEST_OT)
                          }}
                          />
                        </div>
                      )
                    }
                  </>
                )}
            </>
          )}
        </React.Fragment>
        ,
      ]
    },
    Table.SELECTION_COLUMN,
  ];
  return cols;
};
