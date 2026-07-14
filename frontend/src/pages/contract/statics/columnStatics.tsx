
import { ROUTES } from '@/consts/route';
import { TypeUser } from '@/consts/user';
import type { ProColumns } from '@ant-design/pro-table';
import moment from 'moment';
import { FormattedMessage, Link } from 'umi';

export const configColumnsStatics = (pa: {
  checkAccess: ACCESS.Check;
  fetchContract: { value: string | undefined; label: string, code: string }[];
  listContract: API.ContractList | [];
}): ProColumns<API.UserListItem>[] => {

  const cols: ProColumns<API.UserListItem>[] = [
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
          id="pages.searchTable.updateForm.user.fullNameLabel"
          defaultMessage="Họ và tên"
        />
      ),
      dataIndex: 'fullname',
      render: (_, value) => {
        return <Link to={`${ROUTES.USER_DETAIL}${value?.id}`}>{value?.fullname}</Link>;
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.contract.table.name"
          defaultMessage="Tên hợp đồng"
        />
      ),
      hideInSearch: false,
      dataIndex: 'nameContract',
      render: (_, value) => {
        return value?.currentContract?.contract?.name
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.contract.table.code"
          defaultMessage="Mã hợp đồng"
        />
      ),
      dataIndex: 'codeContract',
      render: (_, value) => {
        let rs = TypeUser.NONE_CONTRACT || undefined
        pa.fetchContract.map(async (item: { value: string | undefined; label: string, code: string }) => {
          item?.value === value?.contractId ? rs = item?.code : rs
        });
        return rs;
      },
    },
    {
      title: (
        <FormattedMessage id='pages.contract.staticsEndAtContract' defaultMessage='Hạn hợp đồng' />
      ),
      dataIndex: 'endAtContract',
      valueType: 'date',
      render: (_, value) => {
        return ( value?.currentContract && value.currentContract?.endAt) ? moment(value.currentContract.endAt).format('DD-MM-YYYY') : '-'
      }  
    },
  ];
  return cols;
};
