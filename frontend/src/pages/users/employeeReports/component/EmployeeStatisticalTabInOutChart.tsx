import LineChart from '@/components/Common/LineChart';
import {
  turnOverRateUserReport,
  userInDepartmentReport,
  userTurnOverReport,
} from '@/services/lotus/user';
import { Card, Col, Row } from 'antd';
import { memo, useEffect, useState } from 'react';
import { useIntl } from 'umi';

const EmployeeStatisticalTabInOutChart = () => {
  const intl = useIntl();
  const [dataChart, setDataChart] = useState<API.UserTurnOverReport>({} as API.UserTurnOverReport);

  const dataLeaveInMonth = dataChart?.dataUserByMonth?.map((e) => e.leave);
  const dataOnBoardInMonth = dataChart?.dataUserByMonth?.map((e) => e.onboard);

  const dataMonth = {
    labels: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    datasets: [
      {
        label: intl.formatMessage({
          id: 'component.chart.userChartByYear.onboard',
          defaultMessage: 'Vào làm',
        }),
        data: dataOnBoardInMonth,
        fill: false,
        borderColor: '#389e0d',
        backgroundColor: '#389e0d',
        tension: 0.1,
      },
      {
        label: intl.formatMessage({
          id: 'component.chart.userChartByYear.leave',
          defaultMessage: 'Nghỉ việc',
        }),
        data: dataLeaveInMonth,
        fill: false,
        borderColor: '#cf1322',
        backgroundColor: '#cf1322',
        tension: 0.1,
      },
    ],
  };
  const dataLeaveInYear = dataChart?.dataUserByYear?.map((e) => e.leave);
  const dataOnBoardInYear = dataChart?.dataUserByYear?.map((e) => e.onboard);
  let labelByYear = dataChart?.dataUserByYear?.map((e) => +e.date);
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
          id: 'component.chart.userChartByYear.onboard',
          defaultMessage: 'Vào làm',
        }),
        data: dataLeaveInYear,
        fill: false,
        borderColor: '#389e0d',
        backgroundColor: '#389e0d',
        tension: 0.1,
      },
      {
        label: intl.formatMessage({
          id: 'component.chart.userChartByYear.leave',
          defaultMessage: 'Nghỉ việc',
        }),
        data: dataOnBoardInYear,
        fill: false,
        borderColor: '#cf1322',
        backgroundColor: '#cf1322',
        tension: 0.1,
      },
    ],
  };

  useEffect(() => {
    userTurnOverReport().then((data) => {
      setDataChart(data);
    });
  }, []);
  return (
    <Row>
      <Col span={16}>
        <Card bordered={false}>
          <LineChart
            title={intl.formatMessage({
              id: 'pages.user.employee.chart.personnelChange.byMonth',
              default: 'Biểu đồ biến động nhân sự theo tháng',
            })}
            data={dataMonth}
            aspectRatio={1.9}
          />
        </Card>
      </Col>
      <Col span={8}>
        <Card bordered={false}>
          <LineChart title={intl.formatMessage({
              id: 'pages.user.employee.chart.personnelChange.byYear',
              default: 'Biểu đồ biến động nhân sự theo năm',
            })} data={dataYear} aspectRatio={0.9} />
        </Card>
      </Col>
    </Row>
  );
};
export default memo(EmployeeStatisticalTabInOutChart);
