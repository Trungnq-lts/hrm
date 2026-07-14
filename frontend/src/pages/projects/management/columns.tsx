import React from 'react';
import type { ProColumns } from '@ant-design/pro-table';

import { EditOutlined, DeleteOutlined, FileSyncOutlined } from '@ant-design/icons';
import { FormattedMessage, Link } from 'umi';
import moment from 'moment';
import { ROUTES } from '@/consts/route';
import { ProjectRoles } from '@/consts/roles';

export const configColumns = (pa: {
  onUpdate: (e: API.ProjectListItem) => void;
  onDelete: (e: API.ProjectListItem) => void;
  onHistory: (e: API.ProjectListItem) => void;
  onAddMember: (e: API.ProjectListItem) => void;
  checkAccess: ACCESS.Check;
  initialState: any;
  fetchDepartment: any;
  users: any;
}): ProColumns<API.ProjectListItem>[] => {

  const userMap = new Map();
  if (pa?.users && pa?.users?.length > 0) {
    for (const v of pa?.users) {
      userMap.set(`${v?.id}`, { text: `${v?.username}`, status: v?.username });
    }
  }
  
  const departmentMap = new Map();
  if (pa?.fetchDepartment && pa?.fetchDepartment.length > 0) {
    for (const v of pa?.fetchDepartment) {
      departmentMap.set(`${v?.id}`, { text: `${v?.code} (${v?.company?.code})`, status: v?.code });
    }
  }
  
  const cols: ProColumns<API.ProjectListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.projectCodeLabel"
          defaultMessage="Code dự án"
        />
      ),
      dataIndex: 'code',
      render: (_, record) => {
        return <Link to={`${ROUTES.PROJECTS}${record.id}`}>{record.code}</Link>;
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.projectNameLabel"
          defaultMessage="Tên dự án"
        />
      ),
      dataIndex: 'title',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.projectmanagerLabel"
          defaultMessage="Project manager"
        />
      ),
      dataIndex: 'pmUsername',
      valueType: 'select',
      valueEnum: userMap,
      fieldProps: {
        showSearch: true,
      },
      render: (_, value) => {
        const pm = value?.userProjects?.find(v => v?.roleInProject === ProjectRoles.PM)?.userId;
        return userMap.get(pm)?.text ?? '-'
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.project.createUpdateForm.selectCustomerLable"
          defaultMessage="Khách hàng"
        />
      ),
      dataIndex: 'customer',
      render: (_, value) => value?.customer?.name,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.estimationEffort"
          defaultMessage="Estimation Effort"
        />
      ),
      dataIndex: 'estimationEffort',
      search: false,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.billableEffort"
          defaultMessage="Billable Effort"
        />
      ),
      dataIndex: 'billableEffort',
      search: false,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.statusLabel"
          defaultMessage="Trạng thái"
        />
      ),
      dataIndex: 'status',
      initialValue:'IN_PROGRESS',
      filters: true,
      onFilter: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.timeFilter"
          defaultMessage="Thời gian"
        />
      ),
      dataIndex: 'timeFilter',
      valueType: 'dateMonth',
      hideInTable: true,
    },

    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.startTimeLabel"
          defaultMessage="Thời gian bắt đầu"
        />
      ),
      dataIndex: 'startAt',
      valueType: 'date',
      search: false,
      render: (_, value) => (value?.startAt ? moment(value.startAt as string).format('DD-MM-YYYY') : '')

    },

    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.endTimeLabel"
          defaultMessage="Thời gian kết thúc"
        />
      ),
      dataIndex: 'endAt',
      valueType: 'date',
      search: false,
      render: (_, value) => (value?.endAt ? moment(value.endAt as string).format('DD-MM-YYYY') : '')
    },

    {
      title: (
       <FormattedMessage
       id='pages.searchTable.updateForm.user.onusLabel'
       defaultMessage= 'Phòng ban'
       />
     ),
      dataIndex: 'departmentId',
      fieldProps: {
        showSearch: true,
      },
      valueType:'select',
      valueEnum: departmentMap,
   },

    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.nodeLabel"
          defaultMessage="Ghi chú"
        />
      ),
      dataIndex: 'description',
      search: false,
    },

    {
      title: (
        <FormattedMessage
          id="pages.project.createUpdateForm.selectContractProjectLabel"
          defaultMessage="Hợp đồng dự án"
        />
      ),
      dataIndex: 'contract',
      valueType:'select',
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
      render: (_, record: API.ProjectListItem) => [
        <React.Fragment key="update">
          <>
            {(pa?.checkAccess?.createProject && pa?.checkAccess?.updateProject) && (
              <div title={'Edit'}>
                <EditOutlined
                  style={{ color: '#13c2c2', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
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
            {pa?.checkAccess?.createProject && pa?.checkAccess?.deleteProject && (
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
