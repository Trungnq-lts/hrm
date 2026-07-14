import { regexTextBox } from '@/consts/error';
import { formItemRule } from '@/utils/rules';
import type { ProColumns } from '@ant-design/pro-table';
import { FormattedMessage, useIntl } from 'umi';

export const configColumns = (pa: {
  departmentSearch: any[];
  projectSearch: any[];
}): ProColumns<API.ReportSumOTListItem>[] => {

  const intl = useIntl();

  const mapDepartment = new Map();
  if (pa?.departmentSearch && pa.departmentSearch.length > 0) {
    for (const department of pa.departmentSearch) {
      mapDepartment.set(`${department?.code}`, { text: `${department?.label}`, status: department?.code });
    }
  }

  const projectsMap = new Map();
  if (pa?.projectSearch && pa.projectSearch.length > 0) {
    for (const project of pa.projectSearch) {
      projectsMap.set(`${project?.id}`, { text: `${project?.code}` })
    }
  }

  const cols: ProColumns<API.ReportSumOTListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.department.table.no"
          defaultMessage="STT"
        />
      ),
      render: (_, __, index) => index + 1,
      search: false
    },
    {
      title: (
        <FormattedMessage
          id="pages.report.ot.username"
          defaultMessage="Tên đăng nhập"
        />
      ),
      dataIndex: 'username',
      render: (_, record) => { return record?.user?.username },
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
          id="pages.report.ot.name"
          defaultMessage="Họ và tên"
        />
      ),
      dataIndex: 'name',
      hideInSearch: true,
      render: (_, record) => { return record?.user?.fullname }
    },
    {
      title: (
        <FormattedMessage
          id="pages.report.ot.department"
          defaultMessage="Phòng ban"
        />
      ),
      dataIndex: 'department',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
      },
      render: (_, record) => { return record?.user?.department?.code }
    },
    {
      title: (
        <FormattedMessage
          id="pages.report.ot.project"
          defaultMessage="Dự án"
        />
      ),
      dataIndex: 'project',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
      },
      render: (_, record) => {
        const projects = record?.projects?.map((p: any) => {return p?.code});
        return projects?.join(', ')
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.report.ot.totalTime"
          defaultMessage="Tổng thời gian OT"
        />
      ),
      dataIndex: 'totalTime',
      hideInSearch: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.report.ot.totalOT"
          defaultMessage="Tổng số công OT"
        />
      ),
      dataIndex: 'totalOT',
      hideInSearch: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.report.ot.month"
          defaultMessage="Tháng"
        />
      ),
      dataIndex: 'startAt',
      initialValue: `${new Date().getFullYear()}-${new Date().getMonth() + 1 < 10 ? `0${new Date().getMonth() + 1}` : new Date().getMonth() + 1}`,
      valueType: 'dateMonth',
      hideInTable: true,
    },
  ];

  return cols;
};
