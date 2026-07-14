import { ColumnsType } from "antd/lib/table";
import { FormattedMessage } from "umi";


export const configColumns = (timeColumns:{title?:string,dataIndex?:string}[]) => {

  const cols: ColumnsType<any> = [
    {
      title: <FormattedMessage id="pages.project.detail.tab.budget.version" defaultMessage="Version"/>,
      dataIndex:"version",
      align:"center"
    },
    ...timeColumns,
    {
      title: <FormattedMessage id="pages.project.detail.tab.plan.total" defaultMessage=""/>,
      dataIndex: 'total',
      align:'center'
    },
  ];

  return cols;
};
