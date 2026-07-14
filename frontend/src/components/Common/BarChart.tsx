import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { ReactElement, memo } from 'react';
import { Chart } from 'react-chartjs-2';
import styles from './styles.less';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  ChartDataLabels,
);
interface BarChartProps {
  title: string;
  data: any;
  aspectRatio?: number;
}

const BarChart = ({ title, data, aspectRatio }: BarChartProps): ReactElement => {
  aspectRatio = aspectRatio ? aspectRatio : 1;

  return (
    <div className={styles.chartItem} style={{ minHeight: 400 }}>
      <h2 className={styles.chartTitle}>{title}</h2>
      <Chart
        type="bar"
        options={{
          layout: {
            padding: {
              top:20
            },
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              mode: 'index',
              intersect: true,
            },
            datalabels: {
              align: 'end',
              anchor: 'end',
            },
          },
          scales: {
            x: {
              grid: {
                offset: true,
              },
            },
            y: {
              beginAtZero: true,
            }
          },
          maintainAspectRatio: true,
          aspectRatio: aspectRatio,
          responsive: true,
        }}
        data={data}
        width={700}
        height={300}
      />
    </div>
  );
};

export default memo(BarChart);
