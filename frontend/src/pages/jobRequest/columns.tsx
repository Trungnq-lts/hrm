import { JobRequestStatuses } from '@/consts/jobRequest';
import { CheckCircleOutlined, CloseCircleOutlined, FormOutlined, } from '@ant-design/icons';
import type { ProColumns } from '@ant-design/pro-table';
import React from 'react';
import { FormattedMessage, Link } from 'umi';
export const configColumns = (pa: {
  onApprove: (e: API.JobListItem) => void;
  onReject: (e: API.JobListItem) => void;
  onUpdate: (e: API.JobListItem) => void;
  checkAccess: ACCESS.Check;
}): ProColumns<API.JobListItem>[] => {
  const cols: ProColumns<API.JobListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.job.table.codejob"
          defaultMessage='Mã job (Code job)'
        />
      ),
      dataIndex: 'code',
    },
    {
      title: (
        <FormattedMessage
          id="pages.job.table.project"
          defaultMessage='Dự án'
        />
      ),
      dataIndex: 'projectId',
      hideInSearch: false,
      render: (_, value) => {
        return value?.project?.code;
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.job.table.skill"
          defaultMessage='Yêu cầu kĩ năng'
        />
      ),
      dataIndex: 'skillId',
      render: (_, value: API.JobListItem) => {
        return value?.jobSkills?.map((x: any) => x.code).join(', ')
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.job.table.department"
          defaultMessage='Phòng ban'
        />
      ),
      dataIndex: 'departmentId',
      render: (_, value) => {
        return value?.department?.code;
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.job.table.amount"
          defaultMessage='Số lượng ứng viên'
        />
      ),
      dataIndex: 'number',
      hideInSearch: true
    },
    {
      title: (
        <FormattedMessage
          id="pages.job.table.status"
          defaultMessage='Trạng thái'
        />
      ),
      dataIndex: 'status',
      valueEnum: {
        REJECT: {
          text: JobRequestStatuses.REJECT,
          status: JobRequestStatuses.REJECT
        },
        NEW: {
          text: JobRequestStatuses.NEW,
          status: JobRequestStatuses.NEW
        }
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.job.table.action"
          defaultMessage='Hành Động'
        />
      ),
      hideInSearch: true,
      render: (_, record: API.JobListItem) => [
        <React.Fragment key='update'>
          <div style={{ display: "flex" }}>
            {pa.checkAccess?.createJobRequest && record?.status === JobRequestStatuses.REJECT &&
              <div style={{ margin: "0 12px" }}>
                <FormOutlined
                  style={{ color: '#1890ff', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
                  }}
                />
              </div>
            }
            {pa.checkAccess?.acceptRejectJobRequest && record?.status === JobRequestStatuses.NEW &&
              <div style={{ margin: "0 12px" }}>
                <CheckCircleOutlined
                  style={{ color: '#73d13d', fontSize: '25px' }}
                  onClick={() => {
                    pa.onApprove(record);
                  }}
                />
              </div>
            }
            {pa.checkAccess?.acceptRejectJobRequest && record?.status === JobRequestStatuses.NEW &&
              <div style={{ margin: "0 12px" }}>
                <CloseCircleOutlined
                  style={{ color: '#f5222d', fontSize: '25px' }}
                  onClick={() => {
                    pa.onReject(record);
                  }}
                />
              </div>
            }
          </div>
        </React.Fragment>
      ]
    }
  ]
  return cols;
}