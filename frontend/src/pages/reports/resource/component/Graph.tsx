import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { Label, ValueFilter } from '..';
import { memo, useCallback } from 'react';
import { AllocationStatus } from '@/consts/allocation';
import { format, startOfYear } from 'date-fns';
import { ROUTES } from '@/consts/route';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface GraphProps {
  title: string;
  data: GraphItem;
  activeItem: number;
  valueFilter?: ValueFilter
}

export interface GraphItem {
  labels: string[];
  datasets: Dataset[];
}

interface Dataset {
  label: string;
  data: number[];
  backgroundColor: string;
}
const Graph = ({ title, data, activeItem, valueFilter }: GraphProps) => {
  const navigatePage = useCallback((time: string, status: string) => {
    if(!valueFilter) return;
    let company = "", department = "", month = "", currentTime = new Date(valueFilter?.period?.toString()||"");
    if (valueFilter?.company) company = valueFilter.company;
    if (valueFilter?.department) department = valueFilter.department;

    //tính thời gian dựa trên filter và label trên trục x đồ thị
    if (valueFilter?.viewDetail && time) {
      const timeNumber = parseInt(time);
      if (valueFilter?.viewDetail === 'month') {
        currentTime.setMonth(timeNumber - 1)
      } else if (valueFilter?.viewDetail === 'week') {
        currentTime = startOfYear(currentTime);
        currentTime.setDate(timeNumber * 7);
      } else {
        currentTime = startOfYear(currentTime);
        currentTime.setMonth((timeNumber - 1) * 3)
      }
    }
    month = format(currentTime, "yyyy-MM")
    //chuyển trang
    window.open(`${ROUTES.REPORTS_ALLOCATION}?month=${month}&status=${status}&company=${company}&department=${department}`);
  }, [valueFilter])
  return (
    <div
      style={{
        border: '1px solid #eeee',
        borderRadius: 5,
        background: '#ffff',
        padding: 10,
        minHeight: 200,
      }}>
      <Bar
        options={{
          responsive: true,
          plugins: {
            legend: { position: 'bottom' },
            title: {
              display: true,
              text: title,
              align: 'start',
              font: { size: 22 },
              padding: { bottom: 20, top: 10 },
            },
            tooltip: {
              mode: 'index',
              intersect: true
            }
          },
          scales: {
            x: {
              ticks: {
                color: (c) => { if (c['tick']['value'] == activeItem) return 'green'; else return 'black'; }, // this here
              },
            },
          },
          onClick: (_, elements) => {
            if (elements.length > 0) {
              const element = elements[0];
              //lấy label của datasets
              const dataType = data?.datasets[element?.datasetIndex].label

              //lấy label trên trục x, (tuần,tháng...)
              const dataTime = data?.labels[element?.index]
              const type = dataType === Label.UnAllocate ? AllocationStatus.UNALLOCATION : AllocationStatus.All;
              const time = dataTime?.split(" ");
              navigatePage(time?.[1] || "", type)
            }
          }
        }}

        data={data}
        width={1400}
        height={400}
      />
    </div>
  );
};
export default memo(Graph);
