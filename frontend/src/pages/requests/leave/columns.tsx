import { ReasonLeaveCodes } from '@/consts/reason';
import { DEFAULT_HOUR } from '@/consts/report';
import { requestStatus } from '@/consts/request';
import { formItemRule } from '@/utils/rules';
import { CheckCircleOutlined, CheckOutlined, CloseOutlined, DeleteOutlined, InfoCircleOutlined } from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-table';
import { Table } from 'antd';
import moment from 'moment';
import React from 'react';
import { FormattedMessage, useIntl } from 'umi';
import styles from './leave.less';
import { DATE_TIME_FORMAT } from '@/consts/report';

interface Params {
  onApprove: (e: API.RequestListItem, type: any) => void;
  onReview: (e: API.RequestListItem, type: any) => void;
  onUpdate: (e: API.RequestListItem) => void;
  onDelete: (e: API.RequestListItem) => void;
  listRequest: API.RequestID[];
  checkAccess: ACCESS.Check;
  users: API.UserIdAndName[];
  dataDepartmentSearch?: API.Department[];
  dataProjectsSearch?: API.ProjectListItem[];
  currentUser: API.CurrentUser | undefined;
  reasons?: any;
}
export const configColumns = ({ onApprove, onReview, onUpdate, onDelete, listRequest, checkAccess, users, dataDepartmentSearch, dataProjectsSearch, currentUser, reasons }: Params) => {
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
  const intl = useIntl();
  const isHiddenDepartment = !checkAccess.listDepartment;
  const checkSpecialLeave = (reason: any) => {
    return typeof reason === 'string' && [
      ReasonLeaveCodes.SICK_LEAVE,
      ReasonLeaveCodes.LESS_THAN_THREE_AGE_MATERNITY_LEAVE,
      ReasonLeaveCodes.FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE,
      ReasonLeaveCodes.MATERNITY_LEAVE].includes(reason)
  };

  const validInput = new RegExp(/^([a-zA-Z0-9]){1,255}$/i)

  const cols: ProColumns<API.RequestListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.usernameLabel"
          defaultMessage="Tài khoản"
        />
      ),
      dataIndex: 'user',
      formItemProps: {
        rules: [formItemRule.pattern(intl, 'error.Can not enter special characters and more than 255 characters', validInput)]
      },
      render: (_, value) => value.user?.username,
    },
    {
      hideInTable: isHiddenDepartment,
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.user.onusLabel"
          defaultMessage="Phòng ban"
        />
      ),
      dataIndex: 'department',
      render: (_, value) => {
        const rs = dataDepartmentSearch?.find((item: API.Department) => item?.id === value?.user?.departmentId)
        return `${rs?.code} (${rs?.company?.code})`;
      },
      valueType: 'select',
      fieldProps: {
        showSearch: isHiddenDepartment,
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
      fieldProps: {
        showSearch: true,
      },
      onFilter: true,
      render: (_, value) => value.project?.title,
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
      onFilter: true,
      render: (_, record) => (
        <div className={data.find((o) => o.status === record.status)?.color}> {record.status} </div>
      ),
      initialValue: checkAccess.approveLeaveRequestSpecialOrOt ? requestStatus.PENDING : null,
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
      onFilter: true,
      render: (_, value) => value.reason?.title,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.filter"
          defaultMessage='Lọc theo'
        />
      ),
      dataIndex: 'state',
      valueType: 'select',
      hideInTable: true,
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
      render: (_, value) => value?.startAt ? moment(value.startAt as string).format('DD-MM-YYYY') : ''
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.endTimeLabel"
          defaultMessage="Thời gian kết thúc"
        />
      ),
      dataIndex: 'endAt',
      search: false,
      valueType: 'date',
      render: (_, value) => (value?.endAt ? moment(value.endAt as string).format('DD-MM-YYYY') : '')
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.request.daysLabel"
          defaultMessage="Ngày nghỉ"
        />
      ),
      dataIndex: 'days',
      search: false,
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
      hideInTable:!checkAccess?.exportExcelTimekeepingError,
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
      hideInTable:!checkAccess?.exportExcelTimekeepingError,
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
      render: (_, record: API.RequestListItem) => {
        return [
          <React.Fragment key="update">
            {checkAccess.createRequest && (
              <>
                <div title="Detail">
                  <InfoCircleOutlined
                    className={styles.iconInfo}
                    onClick={() => {
                      onUpdate(record);
                    }}
                  />
                </div>
                {(record?.status === requestStatus.REVIEWED
                  || record?.status === requestStatus.PENDING
                )
                  && (
                    <>
                      {(
                        ((checkAccess.approveRejectLeaveRequestNormal && !checkSpecialLeave(record?.reason?.code))
                          || (checkAccess.approveLeaveRequestSpecialOrOt && checkSpecialLeave(record?.reason?.code)))
                      )
                        && record?.user?.id !== currentUser?.id
                        && (
                          <div title="Approve">
                            <CheckOutlined
                              className={styles.iconApprove}
                              onClick={() => {
                                onApprove(record, requestStatus.APPROVED);
                              }}
                            />
                          </div>
                        )
                      }
                      {
                        record?.status !== requestStatus.REVIEWED
                        && checkSpecialLeave(record.reason?.code)
                        && checkAccess.reviewRequest
                        && !checkAccess.approveLeaveRequestSpecialOrOt
                        && (
                          <div title="Review">
                            <CheckCircleOutlined
                              className={styles.iconReview}
                              onClick={() => {
                                onReview(record, requestStatus.REVIEWED);
                              }}
                            />
                          </div>
                        )
                      }

                      {(
                        (checkAccess.approveRejectLeaveRequestNormal
                          && !checkSpecialLeave(record.reason?.code)
                        )
                        || (checkAccess.rejectLeaveRequestSpecialOrOt
                          && checkSpecialLeave(record.reason?.code)
                        )
                      )
                        && (
                          <div title="Reject">
                            <CloseOutlined
                              className={styles.iconReject}
                              onClick={() => {
                                onApprove(record, requestStatus.REJECTED);
                              }}
                            />
                          </div>
                        )}

                      
                    </>
                  )}
                {
                  checkAccess.deleteRequest
                  && <div title={'Delete'}>
                    <DeleteOutlined
                      className={styles.iconDelete}
                      onClick={() => {
                        onDelete(record);
                      }}
                    />
                  </div>
                }
              </>
            )}
          </React.Fragment>
        ]
      }
    },
    Table.SELECTION_COLUMN,

  ];

  return cols;
};
