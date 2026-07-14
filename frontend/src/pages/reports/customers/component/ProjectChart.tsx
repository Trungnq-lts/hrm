
import { useIntl } from 'umi';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
ChartJS.register(ArcElement, Tooltip, Legend);


export type DualVerticalChartProps = {
  data: any,
  time: string,
}
const ProjectChart = (props: DualVerticalChartProps) => {
  const { data, time } = props;
  const projects = data.projects;

  const intl = useIntl();
  const name = intl.formatMessage({
    id: "pages.searchTable.updateForm.project.sumProjects",
    defaultMessage: "Số lượng dự án"
  })
  const empty = intl.formatMessage({
    id: "component.chart.userChart.empty",
    defaultMessage: "Dữ liệu trống"
  })
  

  const nameVerticalChart = intl.formatMessage(
    {
      id: "pages.customer.createUpdateForm.projectChart",
      defaultMessage: "Số lượng dự án theo thị trường {time}"
    },
    { time: time })

  const options = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: nameVerticalChart,
      },
    },
  };
  const labels = projects?.map((market: API.MarketListItem, index: string) =>  market.name)

  const sumProjects = (market: API.MarketListItem, index: string) => {
    return market.marketProjects?.length
  }
  const backgroundColor = [
    "#ffe58f", "#b7eb8f", "#adc6ff", "#ff7a45", "#ffec3d", "#36cfc9", "#9254de", "#ffd591", "#eaff8f", "#91caff", "#ffadd2",
    "#f5222d", "#faad14", "#52c41a", "#2f54eb", "#871400", "#876800", "#00474f", "#22075e", "#873800", "#3f6600", "#002c8c",
  ]

  const dataChart = {
    labels,
    datasets: [
      {
        label: name,
        data: projects?.map((market: API.MarketListItem, index: string) => sumProjects(market, index)),
        backgroundColor: projects?.map((market: API.MarketListItem, index: string) => backgroundColor[index]),
      },
    ],
  };
  
  return (<>{ labels && labels.length > 0 ? <Pie options={options} data={dataChart} /> : empty}</>)
}


export default ProjectChart;
