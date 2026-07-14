import { listDepartment } from '@/services/lotus/departments';
import { listProjectSelect, reportOffDayUsers } from '@/services/lotus/report';
import { PAGE_SIZE } from '@/utils/consts';
import { PageContainer } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useIntl } from 'umi';
import PagingTotal from '../../users/components/PagingTotal';
import { configColumns } from './columns';
import BtnExportLeave from './component/BtnExportLeave';
import TotalItem from './component/TotalItem';
import FilterBar from './component/FilterBar';

const ReportOffDayPage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const inlt = useIntl();
  const [departmentSearch, setDepartmentSearch] = useState<API.Department[]>([]);
  const [projectSearch, setProjectSearch] = useState<API.ProjectListItem[]>([]);
  const [dataSource, setDataSource] = useState<any>()

  useEffect(() => {
    async function fetchDataAPI() {
      const dataDepartmentSearch = await listDepartment();
      const dataProjectSearch = await listProjectSelect();
      setDepartmentSearch(dataDepartmentSearch?.data);
      setProjectSearch(dataProjectSearch?.data);
    }
    fetchDataAPI();
  }, []);

  const fetchDepartment = () => {
    const rs: any = [];
    const data = departmentSearch;
    if (data && data.length > 0)
      for (const department of data) {
        const hasExist = rs.find((element: any) => element?.label === department.code)
        if (!hasExist) {
          rs.push({ label: department?.code || '', value: department?.id || '', code: department?.code });
        }
      }
    return rs;
  };

  const columns = configColumns({
    departmentSearch: fetchDepartment(),
    projectSearch
  })

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      year: new Date().getFullYear().toString(),
    };
  }, []);

  const [valueFilter, setValueFilter] = useState<API.ReportOffDayParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.ReportOffDayParams) => {
    setValueFilter({ ...valueFilter, ...value });
  };
  const [dataTable, setDataTable] = useState<API.ReportOffDayListItem[]>();
  useEffect(() => {
    reportOffDayUsers(valueFilter)
      .then((data) => {
        setDataTable(data?.data || []);
        setDataSource(data || [])
      })
  }, [valueFilter]);

  return (
    <PageContainer>
       <FilterBar
        handleChangeFilter={handleChangeValueFilter}
        departmentSearch={fetchDepartment()}
        projectSearch={projectSearch}
      />
      <ProTable<API.ReportOffDayListItem, API.ReportOffDayParams>
        debounceTime={300}
        actionRef={actionRef}
        bordered
        pagination={{
          showSizeChanger: true,
          showQuickJumper: true,
          pageSize: PAGE_SIZE,
          showTotal: (total, [rangeStart, rangeEnd]) => <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />,
        }}
        rowKey="id"
        form={{
          ignoreRules: false,
          syncToUrl: (values, type) => {
            if (type === 'get') {
              return { ...values, created_at: [values.startTime, values.endTime] };
            }
            return values;
          },
        }}
        search={false}
        toolBarRender={() => [
          <TotalItem title={inlt.formatMessage({ id: 'pages.report.offDay.totalOffDay' })} value={dataSource?.sumOffDay} />,
          <TotalItem title={inlt.formatMessage({ id: 'pages.report.offDay.totalAnnualLeaveDay' })} value={dataSource?.sumAnnualLeaveDay} />,
          <TotalItem title={inlt.formatMessage({ id: 'pages.report.offDay.totalRemainOffDays' })} value={dataSource?.sumRemainOffDays} />,
          <BtnExportLeave data={dataSource?.data}/>
        ]}
        options={{
          reload: false,
          density: false
        }}
        columns={columns}
        dataSource={dataTable}
      />
    </PageContainer>
  );
};
export default ReportOffDayPage;
