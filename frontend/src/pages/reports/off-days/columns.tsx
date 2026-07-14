import { regexTextBox } from '@/consts/error';
import { formItemRule } from '@/utils/rules';
import type { ProColumns } from '@ant-design/pro-table';
import { FormattedMessage, useIntl } from 'umi';

export const configColumns = (pa: {
  departmentSearch: any;
  projectSearch: API.ProjectListItem[];
}): ProColumns<API.ReportOffDayListItem>[] => {

  const intl = useIntl();

  const mapDepartment = new Map();
  if (pa?.departmentSearch && pa.departmentSearch.length > 0) {
    for (const department of pa.departmentSearch) {
      mapDepartment.set(`${department?.code}`, { text: `${department?.label}`, status: department?.code });
    }
  }

  const mapProject = new Map();
  if (pa?.projectSearch && pa.projectSearch.length > 0) {
    for (const project of pa.projectSearch) {
      mapProject.set(`${project?.id}`, { text: `${project?.code}`, status: project?.id });
    }
  }

  const cols: ProColumns<API.ReportOffDayListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.department.table.no"
          defaultMessage="STT"
        />
      ),
      search: false,
      render: (_, __, index) => index + 1,
    },
    {
      title: (
        <FormattedMessage
          id="pages.report.offDay.username"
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
          id="pages.report.offDay.name"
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
          id="pages.report.offDay.department"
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
          id="pages.report.offDay.project"
          defaultMessage="Dự án"
        />
      ),
      dataIndex: 'project',
      valueType: 'select',
      fieldProps: {
        showSearch: true,
      },
      hideInTable: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.report.offDay.offDay"
          defaultMessage="Tổng số ngày nghỉ có lương"
        />
      ),
      dataIndex: 'totalOffDay',
      hideInSearch: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.report.offDay.annualLeaveDay"
          defaultMessage="Số ngày đã nghỉ"
        />
      ),
      dataIndex: 'totalAnnualLeaveDay',
      hideInSearch: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.report.offDay.remainOffDays"
          defaultMessage="Số ngày nghỉ có lương còn lại"
        />
      ),
      dataIndex: 'remainOffDays',
      hideInSearch: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.report.offDay.year"
          defaultMessage="Năm"
        />
      ),
      dataIndex: 'year',
      initialValue: `${new Date().getFullYear()}`,
      valueType: 'dateYear',
      hideInTable: true,
    },
  ];

  return cols;
};
