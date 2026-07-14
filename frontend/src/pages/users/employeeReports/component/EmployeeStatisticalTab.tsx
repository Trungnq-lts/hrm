import BarChart from '@/components/Common/BarChart';
import {
  userTurnOverReport,
} from '@/services/lotus/user';
import { Row, Col, Card } from 'antd';
import { ReactElement, memo, useEffect, useState } from 'react';
import { useIntl } from 'umi';
import EmployeeStatisticalTabDepartment from './EmployeeStatisticalTabDepartment';
import EmployeeStatisticalTabInOutChart from './EmployeeStatisticalTabInOutChart';
import EmployeeStatisticalTabTurnOverRate from './EmployeeStatisticalTabTurnOverRate';

const EmployeeStatisticalTab = (): ReactElement => {
  const intl = useIntl();
  const [dataChart, setDataChart] = useState<API.UserTurnOverReport>({} as API.UserTurnOverReport);

  useEffect(() => {
    async function fetchReportAPI() {
      const dataUserTurnOver = await userTurnOverReport();
      setDataChart(dataUserTurnOver);
    }
    fetchReportAPI();
  }, []);

  const dataByMonth = dataChart?.dataUserByMonth?.map((month) => month.count) || [];
  const dataMonth = {
    labels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    datasets: [
      {
        label: intl.formatMessage({
          id: 'component.chart.employee.month.total',
          defaultMessage: 'Tổng số nhân viên theo tháng',
        }),
        data: dataByMonth,
        backgroundColor: '#1677FF',
      },
    ],
  };

  const dataByYear = dataChart?.dataUserByYear?.map((year) => +year.count) || [];
  let labelByYear = dataChart?.dataUserByYear?.map((year) => +year.date) || [];
  const length = labelByYear.length;
  if (length < 5) {
    for (let i = 1; i < 6 - length; i++) {
      labelByYear.push(+labelByYear[length - 1] + i);
    }
  }
  const dataYear = {
    labels: labelByYear,
    datasets: [
      {
        label: intl.formatMessage({
          id: 'component.chart.employee.year.total',
          defaultMessage: 'Tổng số nhân viên theo năm',
        }),
        data: dataByYear,
        backgroundColor: '#1677FF',
      },
    ],
  };
  return (
    <>
      <Row className="flex flex-wrap">
        <Col span={16}>
          <Card bordered={false}>
            <BarChart
              title={intl.formatMessage({
                id: 'component.chart.userChartByMonth.title',
                defaultMessage: 'Biểu đồ nhân viên theo tháng',
              })}
              data={dataMonth}
              aspectRatio={3}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card bordered={false}>
            <BarChart
              title={intl.formatMessage({
                id: 'component.chart.userChartByYear.title',
                defaultMessage: 'Biểu đồ nhân viên theo name',
              })}
              data={dataYear}
              aspectRatio={1.5}
            />
          </Card>
        </Col>
      </Row>
      <EmployeeStatisticalTabDepartment />
      <EmployeeStatisticalTabInOutChart />
      <EmployeeStatisticalTabTurnOverRate />
    </>
  );
};

export default memo(EmployeeStatisticalTab);
