import { reportTypeTable } from '@/consts/report';
import { ROUTES } from '@/consts/route';
import { ColumnsType } from 'antd/lib/table';
import { FormattedMessage, Link } from 'umi';

export const configColumns = (viewMode: string, viewDetail?: string | null) => {
  const getFirstColumn: any = () => {
    if (viewDetail) return {
      title: <FormattedMessage id={'pages.common.' + viewDetail} defaultMessage="" />,
      dataIndex: 'month',
      render: (_: string, record: API.ResourceResponse) => {
        if (record.month != undefined) return record.month + 1
        return ''
      }
    }
    if (viewMode === reportTypeTable.department) return { title: <FormattedMessage id={'pages.report.resource.company'} defaultMessage="Công ty" />, dataIndex: 'company', }
    return { title: <FormattedMessage id={'pages.report.resource.no'} defaultMessage="STT" />, render: (_: string, __: API.ResourceResponse, index: number) => index + 1 }
  }

  const getAllocationColumn: any = () => {
    const column = [{
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.resource.allocated"
          defaultMessage="Allocated"
        />
      ),
      dataIndex: 'allocated',
    },];
    if (viewMode === reportTypeTable.department) column.push({
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.resource.unAllocated"
          defaultMessage="UnAllocated"
        />
      ),
      dataIndex: 'unAllocate',
    })
    return column
  }
  const cols: ColumnsType<API.ResourceResponse> = [
    getFirstColumn(),
    {
      title: <FormattedMessage id={'pages.report.resource.' + viewMode} defaultMessage="" />,
      dataIndex: 'name',
      render: (_, record) => {
        if (viewMode === reportTypeTable.project)
          return <Link to={`${ROUTES.PROJECTS}${record?.projectId}`}>{record?.name}</Link>
        return record?.name
      }
    },
    {
      title: <FormattedMessage id={'pages.report.resource.personnel'} defaultMessage="nhân sự" />,
      dataIndex: 'personnel',
    },

    {
      title: <FormattedMessage id={'pages.report.resource.leaves'} defaultMessage="xin nghỉ" />,
      dataIndex: 'leaves',
    },
    {
      title: <FormattedMessage id={'pages.report.resource.ot'} defaultMessage=" OT" />,
      dataIndex: 'ot',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.resource.employee"
          defaultMessage="Employee"
        />
      ),
      dataIndex: 'employee',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.resource.contractor"
          defaultMessage="Contractor"
        />
      ),
      dataIndex: 'contractor',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.resource.effort"
          defaultMessage="Effort"
        />
      ),
      dataIndex: 'total',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.resource.effortByRate"
          defaultMessage="Effort by rate"
        />
      ),
      dataIndex: 'totalByRate',
    },
    ...getAllocationColumn(),
    {
      title: <FormattedMessage id="pages.searchTable.updateForm.resource.ee" defaultMessage="EE" />,
      dataIndex: 'ee',
      render: (_, record) => {
        return `${record.ee}%`;
      },
    },
  ];

  return cols;
};
