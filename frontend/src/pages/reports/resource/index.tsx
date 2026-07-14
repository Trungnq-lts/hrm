import { reportTypeTable } from '@/consts/report';
import { resourceAllocate } from '@/services/lotus/allocations';
import { PageContainer } from '@ant-design/pro-layout';
import { Table, Typography } from 'antd';
import moment from 'moment';
import { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'umi';
import FilterBar from './component/FilterBar';
import Graph from './component/Graph';
import Summary from './component/Summary';
import { configColumns } from './component/TableResourceColumn';
import styles from './styles.less';
const DEFAULT_DEPARTMENT_CODE = "DEV"
export interface ValueFilter {
  periodType?: 'month' | 'year';
  type?: string;
  period?: moment.Moment;
  company?: string;
  department?: string;
  project?: string;
  viewDetail?: 'quarter' | 'month' | 'week' | null
}
export enum Label {
  Allocate = "Allocate",
  UnAllocate = "UnAllocate"
}
const { Text } = Typography;
const ResourceMonitoring: React.FC = () => {
  const int = useIntl()

  const initFilter = useMemo(() => {
    return {
      periodType: 'year',
      type: reportTypeTable.department,
      period: moment(),
      company: 'all',
      department: DEFAULT_DEPARTMENT_CODE,
      project: 'all',
      viewDetail: 'week'
    } as ValueFilter;
  }, []);
  const [valueFilter, setValueFilter] = useState<ValueFilter>(initFilter);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [resource, setResource] = useState<API.ResourceResponse[]>([]);

  const handleChangeFilter = (value: ValueFilter) => {
    setValueFilter({ ...valueFilter, ...value });
  };
  const columnResource = configColumns(valueFilter.type || 'department', valueFilter.viewDetail);

  useEffect(() => {
    setIsLoading(true);
    const param = {
      typeTable: valueFilter?.type,
      typeDate: valueFilter?.periodType,
      date: valueFilter?.period?.format('YYYY-MM-DD'),
      company: valueFilter?.company,
      department: valueFilter?.department,
      project: valueFilter?.project,
      viewDetail: valueFilter.viewDetail,
    };
    resourceAllocate(param)
      .then((data) => {
        setResource(data);
      })
      .catch((err) => console.log(err))
      .finally(() => setIsLoading(false));
  }, [valueFilter]);

  const labels = useMemo(() => {
    return resource?.map((element) => {
      if (element.month != undefined) {
        return `${int.formatMessage({ id: 'pages.common.' + valueFilter.viewDetail })} ${(element.month + 1)}`
      }
      else if (element.company) {
        return `${element.company}-${element.name}`
      }
      else {
        return element.name
      }

    });
  }, [resource, valueFilter]);

  const activeItem = useMemo(() => {
    if (valueFilter.viewDetail) {
      const currentDate = moment();
      const variance = valueFilter.viewDetail === 'month' ? 0 : 1;
      return currentDate.get(valueFilter.viewDetail || 'week') - variance;
    }
    return -1
  }, [valueFilter.viewDetail])

  return (
    <PageContainer>
      <div
        style={{
          border: '1px solid #eeee',
          padding: '10px 10px',
          background: '#ffff',
          borderRadius: 5,
        }}>
        <FilterBar valueFilter={valueFilter} handleChangeFilter={handleChangeFilter} data={resource} />
        <Table
          dataSource={resource}
          columns={columnResource}
          scroll={{ y: 300, }}
          pagination={false}
          bordered
          rowKey={'index'}
          rowClassName={(record) => {

            if (record.month === activeItem) return styles.active
          }}
          loading={isLoading}
          summary={(pageData)=>Summary({pageData,viewMode:valueFilter?.type ||  reportTypeTable.department})}
        />
      </div>
      <div style={{ marginTop: 20 }}>
        <Graph
          activeItem={activeItem}
          title="Allocate"
          data={{
            labels,
            datasets: valueFilter.type === reportTypeTable.department ? [
              {
                label: Label.Allocate,
                backgroundColor: '#65a30d',
                data: resource?.map((element) => +element.allocated),
              },
              {
                label: Label.UnAllocate,
                backgroundColor: '#dc2626',
                data: resource?.map((element) => +element.unAllocate),
              }
            ]:
            [
              {
                label: 'Allocate',
                backgroundColor: '#65a30d',
                data: resource?.map((element) => +element.allocated),
              },
            ],
          }}
          valueFilter={valueFilter}
        />
      </div>
    </PageContainer>
  );
};

export default ResourceMonitoring;
