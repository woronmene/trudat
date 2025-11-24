'use client';

import { useState, useEffect } from 'react';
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
} from 'chart.js';
import dynamic from 'next/dynamic';

// Dynamically import the map component to avoid SSR issues
const Map = dynamic(() => import('@/components/Map'), { ssr: false });

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface TrendData {
  date: string;
  optionResults: {
    [key: string]: number;
  };
}

interface PollOption {
  id: string;
  text: string;
  color: string;
}

interface Poll {
  id: string;
  title: string;
  description: string;
  options: PollOption[];
}

export default function TrendsPage({ params }: { params: Promise<{ pollNumber: string }> }) {
  const [poll, setPoll] = useState<Poll | null>(null);
  const [trendData, setTrendData] = useState<TrendData[]>([]);
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '12m'>('7d');
  const [showMap, setShowMap] = useState(false);
  const [loading, setLoading] = useState(true);
  const [pollNumber, setPollNumber] = useState<string>('');

  useEffect(() => {
    const loadParams = async () => {
      const { pollNumber: pn } = await params;
      setPollNumber(pn);
    };
    loadParams();
  }, [params]);

  useEffect(() => {
    if (pollNumber) {
      const fetchData = async () => {
      try {
        const [pollResponse, trendsResponse] = await Promise.all([
            fetch(`/api/polls/${pollNumber}`),
            fetch(`/api/polls/${pollNumber}/trends?timeRange=${timeRange}`)
        ]);
        
        const [pollData, trendsData] = await Promise.all([
          pollResponse.json(),
          trendsResponse.json()
        ]);
        
        setPoll(pollData);
        setTrendData(trendsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    }
  }, [pollNumber, timeRange]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#8FAADC]"></div>
      </div>
    );
  }

  if (!poll) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-red-500">Poll not found</div>
      </div>
    );
  }

  const chartData = {
    labels: trendData.map(data => data.date),
    datasets: poll.options.map(option => ({
      label: option.text,
      data: trendData.map(data => data.optionResults[option.id] || 0),
      borderColor: option.color,
      backgroundColor: option.color + '20',
      tension: 0.4,
      fill: true,
    })),
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Poll Results Over Time',
        font: {
          size: 16,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Number of Votes',
        },
      },
    },
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">{poll.title} - Trends</h1>
            <div className="flex space-x-4">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as '7d' | '30d' | '12m')}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8FAADC]"
              >
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
                <option value="12m">Last 12 Months</option>
              </select>
              <button
                onClick={() => setShowMap(!showMap)}
                className="px-4 py-2 bg-[#8FAADC] text-white rounded-lg hover:bg-[#7A8FC7] transition-colors"
              >
                {showMap ? 'Hide Map' : 'Show Map'}
              </button>
            </div>
          </div>

          {showMap ? (
            <div className="h-[600px] mb-6">
              <Map pollNumber={pollNumber} options={poll.options} />
            </div>
          ) : (
            <div className="h-[400px] mb-6">
              <Line data={chartData} options={chartOptions} />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {poll.options.map((option) => {
              const latestData = trendData[trendData.length - 1]?.optionResults[option.id] || 0;
              const previousData = trendData[trendData.length - 2]?.optionResults[option.id] || 0;
              const change = ((latestData - previousData) / previousData) * 100;

              return (
                <div
                  key={option.id}
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: option.color + '20' }}
                >
                  <div className="font-semibold" style={{ color: option.color }}>
                    {option.text}
                  </div>
                  <div className="text-2xl font-bold mt-2">{latestData}</div>
                  <div className={`text-sm ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {change >= 0 ? '↑' : '↓'} {Math.abs(change).toFixed(1)}% from previous period
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
} 