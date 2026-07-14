import { projectStatus } from '@/consts/project';
import { ROUTES } from '@/consts/route';
import type { ProColumns } from '@ant-design/pro-table';
import { FormattedMessage, Link } from 'umi';

export const configColumns = (pa: {
  checkAccess: ACCESS.Check;
}): ProColumns<API.UserProjectListItem>[] => {
  const cols: ProColumns<API.UserProjectListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.projectNameLabel"
          defaultMessage="Tên dự án"
        />
      ),
      dataIndex: 'title',
      render: (_, record) => {
          return <Link to={`${ROUTES.PROJECTS}${record?.project?.id}`}>{record?.project?.title}</Link>;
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
      render: (_, record) => {
        return record?.project?.code;
      },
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
      render: (_, record) => {
        return record?.project?.status;
    },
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
  ];

  return cols;
};
