import { PageContainer } from '@ant-design/pro-layout';
import { DatePicker, Select, Tabs } from 'antd';
import { useEffect, useState } from 'react';
import ClientChart from './component/ClientChart';
import styles from './index.less';
import { getMarketsInTimeRange, } from '@/services/lotus/market';
import { getCustomersInTimeRange } from '@/services/lotus/customer';
import { format } from 'date-fns';
import TabPane from '@ant-design/pro-card/lib/components/TabPane';
import { FormattedMessage, useIntl } from 'umi';
import MarketChart from './component/MarketChart';
import ProjectChart from './component/ProjectChart';

const ReportCustomers: React.FC = () => {
  const { Option } = Select;
  const defaultYear = new Date()
  type PickerType = 'year' | 'month';
  const [typeClient, setTypeClient] = useState<PickerType>('year');
  const [typeMarket, setTypeMarket] = useState<PickerType>('year');
  const [typeProject, setTypeProject] = useState<PickerType>('year');
  const [timeClient, setTimeClient] = useState<string>(`${format(defaultYear, "yyyy")}`);
  const [timeMarket, setTimeMarket] = useState<string>(`${format(defaultYear, "yyyy")}`);
  const [timeProject, setTimeProject] = useState<string>(`${format(defaultYear, "yyyy")}`);
  const [activeTab, setActiveTabs] = useState('1');

  const intl = useIntl();
  const PickerWithType = ({
    type,
    onChange,
  }: {
    type: PickerType;
    onChange: any;
  }) => {
    return <DatePicker
      picker={type}
      placeholder={activeTab === '1' ?
        timeClient : activeTab === '2' ?
          timeMarket : activeTab === '3' ? timeProject : defaultYear.toString()}
      format={type === 'month' ? 'MM/yyyy' : 'yyyy'}
      onChange={onChange}
    />
  };

  const onChangeTime = (e: any, type: string) => {
    if (e) {
      if (type === 'month') {
        const time = format(e?._d, "MM/yyyy");
        if (activeTab === '1') setTimeClient(time)
        else if (activeTab === '2') setTimeMarket(time)
        setTimeProject(time)
      } else {
        const time = format(e?._d, "yyyy");
        if (activeTab === '1') setTimeClient(time)
        else if (activeTab === '2') setTimeMarket(time)
        setTimeProject(time)
      }
    } else {
      if (type === 'month') {
        const time = format(defaultYear, "MM/yyyy")
        if (activeTab === '1') setTimeClient(time)
        else if (activeTab === '2') setTimeMarket(time)
        setTimeProject(time)
      } else {
        const time = format(defaultYear, "yyyy")
        if (activeTab === '1') setTimeClient(time)
        else if (activeTab === '2') setTimeMarket(time)
        setTimeProject(time)
      }
    }
  }
  const [data, setData] = useState<any>([])
  useEffect(() => {
    async function getData() {
      const [ dataMarketsIntimeRange, dataProjectIntimeRange, dataCustomerInTimeRange] = await Promise.all(
        [getMarketsInTimeRange(timeMarket), getMarketsInTimeRange(timeProject), getCustomersInTimeRange(timeClient)]
      )
      setData({ markets: dataMarketsIntimeRange.data, customers: dataCustomerInTimeRange.data, projects: dataProjectIntimeRange.data });
    }
    getData();
  }, [timeClient, timeMarket, timeProject, typeClient, typeMarket, typeProject]);

  const filterBy = intl.formatMessage({
    id: 'pages.searchTable.updateForm.request.filter',
    defaultMessage: 'Lọc theo:',
  })
  return (
    <PageContainer>
      <Tabs type='card' onChange={(key) => setActiveTabs(key)} defaultActiveKey={activeTab}>
        <TabPane
          tab={<FormattedMessage id={'pages.customer.createUpdateForm.aboutClients'} defaultMessage='Khách hàng' />}
          key="1"
        >
          <div className={styles.searchForm}>
            <div className={styles.formSeclect}>
              <span>{filterBy}:</span>
              <Select
                className={styles.select}
                value={typeClient}
                onChange={setTypeClient}
              >
                <Option value="year">Year</Option>
                <Option value="month">Month</Option>
              </Select>
            </div>
            <PickerWithType
              type={typeClient} onChange={(event: any) => onChangeTime(event, typeClient)}
            />
          </div>
          <div className={styles.lineChart}>
            <ClientChart data={data} time={timeClient} />
          </div>
        </TabPane>
        <TabPane
          tab={<FormattedMessage id={'pages.customer.createUpdateForm.aboutMarkets'} defaultMessage='Thị trường' />}
          key="2"
        >
          <div className={styles.searchForm}>
            <div className={styles.formSeclect}>
              <span>{filterBy}:</span>
              <Select
                className={styles.select}
                value={typeMarket}
                onChange={setTypeMarket}
              >
                <Option value="year">Year</Option>
                <Option value="month">Month</Option>
              </Select>
            </div>
            <PickerWithType
              type={typeMarket} onChange={(event: any) => onChangeTime(event, typeMarket)}
            />
          </div>
          <div className={styles.lineChart}>
            <MarketChart data={data} time={timeMarket} />
          </div>
        </TabPane>
        <TabPane
          tab={<FormattedMessage id={'pages.customer.createUpdateForm.aboutProjects'} defaultMessage='Dự án' />}
          key="3"
        >
          <div className={styles.searchForm}>
            <div className={styles.formSeclect}>
              <span>{filterBy}:</span>
              <Select
                className={styles.select}
                value={typeProject}
                onChange={setTypeProject}
              >
                <Option value="year">Year</Option>
                <Option value="month">Month</Option>
              </Select>
            </div>
            <PickerWithType
              type={typeProject} onChange={(event: any) => onChangeTime(event, typeProject)}
            />
          </div>
          <div className={styles.pieChart}>
            <ProjectChart data={data} time={timeProject} />
          </div>
        </TabPane>
      </Tabs>
    </PageContainer>
  );
};

export default ReportCustomers;
