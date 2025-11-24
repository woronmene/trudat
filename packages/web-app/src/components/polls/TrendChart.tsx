import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
} from 'chart.js';
import 'chartjs-adapter-date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  TimeScale
);

interface TrendChartProps {
  timeSeriesData: {
    timestamp: Date;
    options: {
      id: string;
      text: string;
      color: string;
      votes: number;
    }[];
  }[];
}

export default function TrendChart({ timeSeriesData }: TrendChartProps) {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Poll Option Trends Over Time',
      },
    },
    scales: {
      x: {
        type: 'time' as const,
        time: {
          unit: 'day' as const,
        },
        title: {
          display: true,
          text: 'Date',
        },
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Votes',
        },
      },
    },
  };

  const data = {
    labels: timeSeriesData.map(point => point.timestamp),
    datasets: timeSeriesData[0].options.map(option => ({
      label: option.text,
      data: timeSeriesData.map(point => 
        point.options.find(o => o.id === option.id)?.votes || 0
      ),
      borderColor: option.color,
      backgroundColor: option.color,
      tension: 0.1,
    })),
  };

  return (
    <div className="w-full h-[400px]">
      <Line options={options} data={data} />
    </div>
  );
} 