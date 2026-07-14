import { ROUTES } from '@/consts/route';
import type { ProColumns } from '@ant-design/pro-table';
import { FormattedMessage, Link } from 'umi';

export const configColumns = (pa: {
  onDelete: (e: API.JobListItem) => void;
  onUpdate: (e: API.JobListItem) => void;
  checkAccess: ACCESS.Check;
}): ProColumns<API.JobListItem>[] => {
  const cols: ProColumns<API.JobListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.job.table.title"
          defaultMessage="Tiêu đề"
        />
      ),
      render: (_, record) => {
        return <Link to={`${ROUTES.RECRUITMENT_JOB_REQUESTS_CANDIDATE}${record?.id}`}>{record?.title}</Link>;
      },
      dataIndex: 'title',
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
          id="pages.job.table.codejob"
          defaultMessage='Mã job'
        />
      ),
      dataIndex: 'code',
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
        return value?.jobSkills?.map((v: any) => v.code)?.join(', ');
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
    }
  ]
  return cols;
}