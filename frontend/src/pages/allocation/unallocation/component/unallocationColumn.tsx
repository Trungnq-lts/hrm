import type { ProColumns } from '@ant-design/pro-table';
import Tooltip from 'antd/es/tooltip';
import moment from 'moment';
import { FormattedMessage } from 'umi';
import Style from '../style.less';

export type StatisticalDot = {
  id: number;
  isActives: number[];
  account: string;
  projectCode: string;
};
export const configColumns = () => {
  const cols: ProColumns<StatisticalDot>[] = [
    {
      title: (
        <FormattedMessage id="pages.statisticalTable.allocate.account" defaultMessage="Tài khoản" />
      ),
      dataIndex: 'account',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.projectCodeLabel"
          defaultMessage="Code dự án"
        />
      ),
      dataIndex: 'projectCode',
    },
    {
      title: (
        <FormattedMessage
          id="pages.statisticalTable.allocate.statistical"
          defaultMessage="Thống kê"
        />
      ),
      search: false,
      render: (_, record) => {
        return (
          <div>
            {record.isActives.map((isActive, index) => (
              <Tooltip key={index} title={index + 1}>
                <span
                  style={moment().date() == index + 1 ? { border: '1px solid #ff5151' } : {}}
                  className={isActive % 4 == 0 ? Style.dotActive : Style.dotUnactive}
                ></span>
              </Tooltip>
            ))}
          </div>
        );
      },
    },
  ];
  return cols;
};
