import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { useIntl } from 'umi';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export type DualVerticalChartProps = {
  data: any,
  time: string,
}
const MarketChart = (props: DualVerticalChartProps) => {
  const { data, time } = props;
  const markets = data.markets;

  const intl = useIntl();
  const nameEst = intl.formatMessage({
    id: "pages.searchTable.updateForm.project.estimationEffort",
    defaultMessage: "Estimation effort"
  })
  const nameBill = intl.formatMessage({
    id: "pages.searchTable.updateForm.project.billableEffort",
    defaultMessage: "Billable effort"
  })
  const nameVerticalChart = intl.formatMessage(
    {
      id: "pages.customer.createUpdateForm.marketChart",
      defaultMessage: "Thống kê thị trường {time}"
    },
    { time: time })

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: nameVerticalChart,
      },
    },
  };
  const labels = markets?.map((market: API.MarketListItem, index: string) => {
    return market.name
  })
  const dataEst = (market: API.MarketListItem, index: string) => {
    let sumEst = 0;
    if(market){
      market.marketProjects?.forEach((project: API.Project) => {
        project.estimationEffort ? sumEst += project?.estimationEffort : sumEst
      })
    }
    return sumEst
  }
  const dataBill = (market: API.MarketListItem, index: string) => {
    let sumBill = 0;
    if(market){
      market.marketProjects?.forEach((project: API.Project) => {
        project.estimationEffort ? sumBill += project?.estimationEffort : sumBill
      })
    }
    return sumBill
  }

  useEffect(() => {
   
  }, [time])

  const dataChart = {
    labels,
    datasets: [
      {
        label: nameEst,
        data: markets?.map((market: API.MarketListItem, index: string) => dataEst(market, index)),
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
      },
      {
        label: nameBill,
        data: markets?.map((market: API.MarketListItem, index: string) => dataBill(market, index)),
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
      },
    ],
  };

  return (<Bar width={800} height={350} options={options} data={dataChart} />)
}


export default MarketChart;
