import { projectStatus } from '@/consts/project';
import type { ProColumns } from '@ant-design/pro-table';
import { FormattedMessage, Link } from 'umi';
import { ROUTES } from '@/consts/route';

export const configAllColumns = (pa: {
  checkAccess: ACCESS.Check;
}): ProColumns<API.ProjectListItem>[] => {
  const cols: ProColumns<API.ProjectListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.projectNameLabel"
          defaultMessage="Tên dự án"
        />
      ),
      dataIndex: 'title',
      render: (_, record) => {
          return <Link to={`${ROUTES.PROJECTS}${record?.id}`}>{record?.title}</Link>;
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.projectCodeLabel"
          defaultMessage="Code dự án"
        />
      ),
      dataIndex: 'code',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.statusLabel"
          defaultMessage="Trạng thái"
        />
      ),
      dataIndex: 'status',
      filters: true,
      onFilter: true,
      initialValue:projectStatus.IN_PROGRESS,
      valueEnum: {
        CLOSED: {
          text: projectStatus.CLOSED,
          status: projectStatus.CLOSED,
        },
        NOT_STARTED: {
          text: projectStatus.NOT_STARTED,
          status: projectStatus.NOT_STARTED,
        },
        IN_PROGRESS: {
          text: projectStatus.IN_PROGRESS,
          status: projectStatus.IN_PROGRESS,
        },
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.billableEffortMM"
          defaultMessage="Tổng số Billable (MM)"
        />
      ),
      dataIndex: 'billableEffort',
      search:false,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.hourOtInMonth"
          defaultMessage="Số giờ OT"
        />
      ),
      dataIndex: 'hourOtInMonth',
      search:false,
      render :(_,record) => record?.hourOtInMonth?.toFixed(1)
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.effortInMonth"
          defaultMessage="Số Effort đã dùng trong tháng (MD)"
        />
      ),
      dataIndex: 'effortInMonth',
      search:false,
      render :(_,record) => record?.effortInMonth?.toFixed(1)
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.totalEffort"
          defaultMessage="Số Effort đã sử dụng (MD)"
        />
      ),
      dataIndex: 'totalEffort',
      search:false,
      render :(_,record) => record?.totalEffort?.toFixed(1)
    },
  ];

  return cols;
};
