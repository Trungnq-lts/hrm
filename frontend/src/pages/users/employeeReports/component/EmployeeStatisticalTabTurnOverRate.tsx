import LineChart from '@/components/Common/LineChart';
import { turnOverRateUserReport } from '@/services/lotus/user';
import { Card, Col, Row } from 'antd';
import { memo, useEffect, useState } from 'react';
import { useIntl } from 'umi';

const EmployeeStatisticalTabTurnOverRate = () => {
  const intl = useIntl();
  const [dataChart, setDataChart] = useState<API.UserTurnOverRateReport>(
    {} as API.UserTurnOverRateReport,
  );

  const dataRatioByMonth = dataChart?.dataTurnOverRateByMonth?.map((e) => e.rate);

  const dataMonth = {
    labels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    datasets: [
      {
        label: intl.formatMessage({
          id: 'component.chart.userChartByYear.ratio',
          defaultMessage: 'Tỉ lệ (%)',
        }),
        data: dataRatioByMonth,
        fill: false,
        borderColor: '#389e0d',
        backgroundColor: '#389e0d',
        tension: 0.1,
      },
    ],
  };
  const dataRatioByYear = dataChart?.dataTurnOverRateByYear?.map((e) => e.rate);
  let labelByYear = dataChart?.dataTurnOverRateByYear?.map((e) => +e.date);
  const length = labelByYear?.length;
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
          id: 'component.chart.userChartByYear.ratio',
          defaultMessage: 'Tỉ lệ (%)',
        }),
        data: dataRatioByYear,
        fill: false,
        borderColor: '#389e0d',
        backgroundColor: '#389e0d',
        tension: 0.1,
      },
    ],
  };

  useEffect(() => {
    turnOverRateUserReport().then((data) => {
      setDataChart(data);
    });
  }, []);
  return (
    <Row>
      <Col span={16}>
        <Card bordered={false}>
          <LineChart
            title={intl.formatMessage({
              id: 'pages.user.employee.chart.turnOverRate.byMonth',
              default: 'Biểu đồ turn over rate theo tháng',
            })}
            data={dataMonth}
            aspectRatio={1.9}
          />
        </Card>
      </Col>
      <Col span={8}>
        <Card bordered={false}>
          <LineChart title={intl.formatMessage({
              id: 'pages.user.employee.chart.turnOverRate.byYear',
              default: 'Biểu đồ turn over rate theo năm',
            })} data={dataYear} aspectRatio={0.9} />
        </Card>
      </Col>
    </Row>
  );
};
export default memo(EmployeeStatisticalTabTurnOverRate);
