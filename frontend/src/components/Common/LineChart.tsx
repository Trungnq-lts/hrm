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
import { memo } from 'react';
import { Line } from 'react-chartjs-2';
import styles from './styles.less';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
);
interface LineChartProps {
  data: any,
  title: string,
  aspectRatio: number
}

const LineChart = ({ data, title, aspectRatio}: LineChartProps) => {

  return (
    <div className={styles.chartItem} style={{ minHeight: 600 }}>
      <h2 className={styles.chartTitle}>
        {title}
      </h2>
      <Line
          options={{
          plugins: {
            legend: { position: 'bottom' },
            tooltip: {
              mode: 'index',
              intersect: true,
            },
          },
          responsive: true,
          maintainAspectRatio: true,
          aspectRatio: aspectRatio,
        }}
        data={data}
        width={700}
        height={250} />
    </div>
  );
};
export default memo(LineChart);
