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
const ClientChart = (props: DualVerticalChartProps) => {
  const { data, time } = props;
  const customers = data.customers;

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
      id: "pages.customer.createUpdateForm.titleVerticalChart",
      defaultMessage: "Thống kê khách hàng {time}"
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

  const labels = customers?.map((customer: API.CustomerListItem) => {
    return customer.name
  })
  const dataEst = (customer: string, index: number) => {
    let sumEst = 0;
    if(customer){
      customers[index]?.customerPojects?.forEach((project: API.Project) => {
        project.estimationEffort ? sumEst += project?.estimationEffort : sumEst
      })
    }
    return sumEst
  }
  const dataBill = (customer: string, index: number) => {
    let sumBill = 0;
    if(customer){
      customers[index]?.customerPojects?.forEach((project: API.Project) => {
        project.billableEffort ? sumBill += project?.billableEffort : sumBill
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
        data: customers?.map((customer: string, index: number) => dataEst(customer, index)),
        backgroundColor: 'rgba(255, 99, 132, 0.5)',
      },
      {
        label: nameBill,
        data: customers?.map((customer: string, index: number)=> dataBill(customer, index)),
        backgroundColor: 'rgba(53, 162, 235, 0.5)',
      },
    ],
  };

  return (<Bar width={800} height={350} options={options} data={dataChart} />)
}


export default ClientChart;
