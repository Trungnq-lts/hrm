import { ColumnsType } from "antd/lib/table";
import { FormattedMessage } from "umi";


export const configColumns = (timeColumns:{title?:string,dataIndex?:string}[]) => {

  const cols: ColumnsType<any> = [
    {
      title: <FormattedMessage id="pages.common.table.no" defaultMessage=""/>,
      render: (_, __, index) => index + 1,
      width: 60,
      align: 'center',
    },
    {
      title: <FormattedMessage id="pages.project.detail.tab.plan.username" defaultMessage=""/>,
      dataIndex: 'username',
    },
    {
      title: <FormattedMessage id="pages.project.detail.tab.plan.role" defaultMessage=""/>,
      dataIndex: 'role',
      render: (_, record) => record?.role ?? 'OLD PM',
    },
    {
      title: <FormattedMessage id="pages.project.detail.tab.plan.level" defaultMessage=""/>,
      dataIndex: 'level',
    },
    {
      title: <FormattedMessage id="pages.project.detail.tab.plan.rate" defaultMessage=""/>,
      dataIndex: 'rate',
    },
    {
      title: <FormattedMessage id="pages.report.resource.ot" defaultMessage=""/>,
      dataIndex: 'totalOt',
      render:(_,record)=>record?.totalOt?.toFixed(1)
    },
    {
      title: <FormattedMessage id="pages.report.resource.leaves" defaultMessage=""/>,
      dataIndex: 'totalLeave',
      render:(_,record)=>record?.totalLeave?.toFixed(1)
    },
    ...timeColumns,
    {
      title: <FormattedMessage id="pages.project.detail.tab.plan.total" defaultMessage=""/>,
      dataIndex: 'total',
    },
    {
      title: <FormattedMessage id="pages.project.detail.tab.plan.totalByRate" defaultMessage=""/>,
      dataIndex: 'totalByRate',
    },
  ];

  return cols;
};
