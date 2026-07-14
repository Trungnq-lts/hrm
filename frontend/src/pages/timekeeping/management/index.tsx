import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useIntl, useModel, history, FormattedMessage } from 'umi';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import { configColumns } from './columns';
import access from '@/access';
import { PAGE_SIZE } from '@/utils/consts';
import { getErrorInMonth, getListTimekeeping } from '@/services/lotus/timekeeping';
import BtnExport from './ExportToExcel';
import moment from 'moment';
import { message, Tooltip } from 'antd';
import { sendMail } from '@/services/lotus/email';
import { IgnoreEmail } from '@/consts/user';
import SendMailForm from './SendMailForm';
import { EmailTypes } from '@/consts/email';
import { ROUTES } from '@/consts/route';
import { getCompany } from '@/services/lotus/company';
import { listDepartment } from '@/services/lotus/departments';
import FilterBar from './FilterBar';
import { DATE_FORMAT_MONTH } from '@/utils/format';

const UserList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const intl = useIntl();
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);

  const [date, setDate] = useState(moment().format('YYYY-MM'));
  const [mailFormVisible, handleMailFormVisible] = useState(false);
  const [departments, setDepartments] = useState<API.DepartmentList>();
  const [listCompanies, setListCompanies] = useState<API.CompanyList>()
  const [listDataTimeKeeping, setListDataTimeKeeping] = useState<API.TimeKeepingListItem[]>([]);

  useEffect(() => {
    async function fetchDepartmentAPI() {
      const dataDepartments = await listDepartment();
      setDepartments(dataDepartments)
      const dataCompany = await getCompany();
      setListCompanies(dataCompany)
    }
    fetchDepartmentAPI();
  }, []);

  useEffect(() => {
    Promise.resolve(getListTimekeeping()).then((data: any) => {
      setListDataTimeKeeping(data?.data.map((d: any) => {
        return { ...d, label: d?.username || '', value: d?.id || '' }
      }))
    })

  }, [])

  const columns = configColumns({
    checkAccess,
    fetchDepartment: departments?.data,
    listCompanies: listCompanies?.data
  });

  const showing = (rangeStart: number, rangeEnd: number, total: number) => {
    return intl.formatMessage(
      {
        id: 'pages.table.pagination',
        defaultMessage: 'Hiển thị {rangeStart} - {rangeEnd} trên {total} bản ghi'
      },
      {
        rangeStart: rangeStart, rangeEnd: rangeEnd, total: total
      }
    )
  }

  const handleSendEmail = async (date: any, link: string) => {
    const errorInMonth = await getErrorInMonth(date);
    const data = errorInMonth.map((v: any) => {
      return {
        to: v?.email,
        type: EmailTypes.TIMEKEEPING,
        data: {
          ...v, link: link?.trim()
        }
      }
    })
    const dataSend = data.filter((v: any) => (!IgnoreEmail.includes(v?.to)));
    const hide = message.loading(intl.formatMessage({ id: 'component.message.sendingEmail', defaultMessage: 'Đang gửi...' }));
    try {
      await sendMail(dataSend);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.sendEmailSuccess', defaultMessage: 'Email đang được gửi' }));
      setValueFilter({...valueFilter});
      return true;
    } catch (error) {
      hide();
      message.error(intl.formatMessage({ id: 'component.message.sendEmailError', defaultMessage: 'Xử lý lỗi. Thử lại!' }));
      return false;
    }
  }

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      pageSize: PAGE_SIZE,
      inAt: moment(new Date()).format(DATE_FORMAT_MONTH),
    };
  }, []);

  const [valueFilter, setValueFilter] = useState<API.TimekeepingQueryParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.TimekeepingQueryParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTable, setDataTable] = useState<API.TimeKeepingListItem[]>();
  useEffect(() => {
    getListTimekeeping(valueFilter, { current: 1, pageSize: PAGE_SIZE, })
      .then((data) => {
        setDataTable(data?.data || []);
        setListDataTimeKeeping(data?.data || [])
      })
  }, [valueFilter]);

  return (
    <PageContainer>
      <FilterBar
        handleChangeFilter={handleChangeValueFilter}
        fetchDepartment={departments?.data || []}
        listCompanies={listCompanies?.data || []}
      />
      <ProTable<API.TimeKeepingListItem, API.TimekeepingQueryParams>
        debounceTime={300}
        actionRef={actionRef}
        options={{
          reload: false,
          density: false
        }}
        pagination={{
          pageSize: PAGE_SIZE,
          showTotal: (total, range) => (
            <div>{showing(range[0], range[1], total)}</div>
          )
        }}
        rowKey="id"
        form={{
          syncToUrl: (values, type) => {
            if (type === 'get') {
              return { ...values, created_at: [values.startTime, values.endTime] };
            }
            return values;
          },
        }}
        search={false}
        onSubmit={params => { if (params?.inAt) setDate(params?.inAt) }}
        toolBarRender={() => [
          <Tooltip title={intl.formatMessage({
            id: 'pages.project.management.export',
            defaultMessage: 'Tải xuống bản excel'
          })}><div><BtnExport listDataTimeKeeping={listDataTimeKeeping} /></div>
          </Tooltip>,
        ]}
        columns={columns}
        dataSource={dataTable}
      />
      <SendMailForm
        onSubmit={async (value, cb) => {
          const dataLink = value?.link ?? '';
          const success = await handleSendEmail(date, dataLink);
          if (success) {
            handleMailFormVisible(false);
            history.push(ROUTES.TIMEKEEPING_LIST);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') cb();
          }
        }}
        onCancel={() => handleMailFormVisible(false)}
        modalVisible={mailFormVisible}
      />
    </PageContainer>
  );
};

export default UserList;