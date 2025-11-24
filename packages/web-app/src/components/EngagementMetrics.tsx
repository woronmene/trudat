'use client';

import React, { useState, useEffect } from 'react';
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
import { FiActivity } from 'react-icons/fi';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface EngagementMetricsProps {
  pollNumber: string;
  startDate: Date;
  endDate: Date;
}

interface DailyVoterData {
  date: string;
  newVoters: number;
}

export default function EngagementMetrics({ pollNumber, startDate, endDate }: EngagementMetricsProps) {
  const [data, setData] = useState<DailyVoterData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEngagementData = async () => {
      if (!pollNumber || pollNumber === 'all') return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await fetch(
          `/api/public/polls/${pollNumber}/analytics?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
        );
        
        if (!response.ok) {
          throw new Error('Failed to fetch engagement data');
        }
        
        const responseData = await response.json();
        
        // Process time distribution data to show new voters per day
        const dailyVoterData: DailyVoterData[] = responseData.timeDistribution?.map((item: any, index: number) => ({
          date: new Date(startDate.getTime() + index * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric'
          }),
          newVoters: item.count
        })) || [];
        
        setData(dailyVoterData);
      } catch (error) {
        console.error('Error fetching engagement data:', error);
        setError('Failed to load engagement metrics');
      } finally {
        setIsLoading(false);
      }
    };

    fetchEngagementData();
  }, [pollNumber, startDate, endDate]);

  if (isLoading) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <FiActivity className="w-4 h-4 text-white" />
          <h3 className="text-base font-semibold text-white">Peak Activity</h3>
        </div>
        <div className="flex items-center justify-center h-24">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <FiActivity className="w-4 h-4 text-white" />
          <h3 className="text-base font-semibold text-white">Peak Activity</h3>
        </div>
        <div className="text-red-400 text-center py-6 text-sm">
          {error || 'No data available'}
        </div>
      </div>
    );
  }

  const chartData = {
    labels: data.map(item => item.date),
    datasets: [
      {
        label: 'New Voters',
        data: data.map(item => item.newVoters),
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#3B82F6',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#3B82F6',
        borderWidth: 1,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          color: 'white',
          font: {
            size: 11,
          },
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
      x: {
        ticks: {
          color: 'white',
          font: {
            size: 11,
          },
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
    },
  };

  return (
    <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
      <div className="flex items-center gap-2 mb-3">
        <FiActivity className="w-4 h-4 text-white" />
        <h3 className="text-base font-semibold text-white">Peak Activity</h3>
      </div>

      {/* Activity Chart */}
      <div className="h-32">
        <Line data={chartData} options={chartOptions} />
      </div>
    </div>
  );
} 