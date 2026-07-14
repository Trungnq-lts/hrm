import { PAGE_SIZE } from '@/utils/consts';
import { PageContainer } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { useEffect, useMemo, useRef, useState } from 'react';
import PagingTotal from '../../users/components/PagingTotal';
import { configColumns } from './columns';
import { listProjectSelect, sumOTUser } from '@/services/lotus/report';
import { listDepartment } from '@/services/lotus/departments';
import { Table, Typography } from 'antd';
import ExportsOt from './ExportOT';
import FilterBar from './FilterBar';

const { Text } = Typography
const CompanyPage: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [departmentSearch, setDepartmentSearch] = useState<API.Department[]>([]);
  const [projectsSearch, setProjectsSearch] = useState<API.ProjectListItem[]>([]);
  const [dataOt, setDataOt] = useState<API.ReportSumOTListItem[]>([]);

  useEffect(() => {
    async function fetchDataAPI() {
      const dataDepartmentSearch = await listDepartment();
      const dataProjectSearch = await listProjectSelect();
      setDepartmentSearch(dataDepartmentSearch?.data);
      setProjectsSearch(dataProjectSearch?.data);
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
    projectSearch: projectsSearch
  })

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      startAt: new Date().toDateString(),
    };
  }, []);

  const [valueFilter, setValueFilter] = useState<API.ReportSumOTParams>(initValueFilter);

  const handleChangeValueFilter = (value: API.ReportSumOTParams) => {
    console.log("valueFilter: ", valueFilter)
    setValueFilter({ ...valueFilter, ...value });
  };
  const [dataTable, setDataTable] = useState<API.ReportSumOTListItem[]>();
  useEffect(() => {
    sumOTUser(valueFilter)
      .then((data) => {
        setDataTable(data?.data || []);
        setDataOt(data?.data || [])
      })
  }, [valueFilter]);

  return (
    <PageContainer>
       <FilterBar
        handleChangeFilter={handleChangeValueFilter}
        departmentSearch={fetchDepartment()}
        projectSearch={projectsSearch}
      />
      <ProTable<API.ReportSumOTListItem, API.ReportSumOTParams>
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          showSizeChanger: true,
          showQuickJumper: true,
          pageSize: PAGE_SIZE,
          showTotal: (total, [rangeStart, rangeEnd]) => <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />,
        }}
        rowKey="userId"
        options={{
          reload: false,
          density: false
        }}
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
          <ExportsOt dataOts={dataOt}/>
        ]}
        columns={columns}
        dataSource={dataTable}
        summary={pageData => {
          let totalHours = 0;
          let totalDays = 0;
          pageData.forEach(({ totalTime,
            totalOT}) => {
              totalTime && (totalTime != 0) ? totalHours += totalTime : totalHours
              totalOT && (totalOT != 0) ? totalDays += totalOT : totalDays
          });
          return (
            <>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={5}>Total</Table.Summary.Cell>
                <Table.Summary.Cell index={5}>
                  <Text type="danger">{totalHours}</Text>
                </Table.Summary.Cell>
                <Table.Summary.Cell index={6}>
                  <Text type="danger">{totalDays}</Text>
                </Table.Summary.Cell>
              </Table.Summary.Row>
            </>
          );
        }}
      />
    </PageContainer>
  );
};
export default CompanyPage;
