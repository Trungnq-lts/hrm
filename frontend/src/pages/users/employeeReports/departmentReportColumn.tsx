import { ProColumns } from '@ant-design/pro-table';
import { FormattedMessage } from 'umi';

export const departmentReportConfigColumns = (): ProColumns<API.UserInDepartmentReport>[] => {
  const cols: ProColumns<API.UserInDepartmentReport>[] = [
    {
      title: <FormattedMessage id="pages.user.employee.table.column.department" defaultMessage="Phòng ban" />,
      dataIndex: 'department',
      width: "33%",
    },
    {
      title: <FormattedMessage id="pages.user.employee.table.column.personnelTotal" defaultMessage="Số lượng nhân sự" />,
      dataIndex: 'count',
      width: "33%",
    },
    {
      title: <FormattedMessage id="pages.user.employee.table.column.personnelRatio" defaultMessage="Tỉ lệ nhân sự (%)" />,
      dataIndex: 'rate',
      width: "33%",
    },
  ];

  return cols;
};
