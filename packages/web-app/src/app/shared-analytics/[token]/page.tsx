'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { woolbrookTheme } from '@/styles/woolbrook-theme';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface SharedAnalyticsData {
  poll: {
    id: string;
    title: string;
    description: string | null;
    createdAt: string;
    endDate: string | null;
    status: string;
  };
  options: {
    id: string;
    text: string;
    votes: number;
  }[];
  totalVotes: number;
  permissions: string[];
}

export default function SharedAnalyticsPage() {
  const params = useParams();
  const [data, setData] = useState<SharedAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(`/api/analytics/share?token=${params.token}`);
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to fetch analytics data');
        }
        const result = await response.json();
        setData(result.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params.token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-red-500 text-center">
          <h1 className="text-2xl font-bold mb-2">Error</h1>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500 text-center">
          <h1 className="text-2xl font-bold mb-2">No Data Available</h1>
          <p>The analytics data you're looking for is not available.</p>
        </div>
      </div>
    );
  }

  const barChartData = {
    labels: data.options.map(option => option.text),
    datasets: [
      {
        label: 'Votes',
        data: data.options.map(option => option.votes),
        backgroundColor: data.options.map((_, index) => {
          const colorKey = `option${(index % 4) + 1}` as keyof typeof woolbrookTheme.colors.pollOptions;
          return woolbrookTheme.colors.pollOptions[colorKey] + '80'; // Adding 50% opacity
        }),
        borderColor: data.options.map((_, index) => {
          const colorKey = `option${(index % 4) + 1}` as keyof typeof woolbrookTheme.colors.pollOptions;
          return woolbrookTheme.colors.pollOptions[colorKey];
        }),
        borderWidth: 1,
      },
    ],
  };

  const doughnutChartData = {
    labels: data.options.map(option => option.text),
    datasets: [
      {
        data: data.options.map(option => option.votes),
        backgroundColor: data.options.map((_, index) => {
          const colorKey = `option${(index % 4) + 1}` as keyof typeof woolbrookTheme.colors.pollOptions;
          return woolbrookTheme.colors.pollOptions[colorKey] + '80'; // Adding 50% opacity
        }),
        borderColor: data.options.map((_, index) => {
          const colorKey = `option${(index % 4) + 1}` as keyof typeof woolbrookTheme.colors.pollOptions;
          return woolbrookTheme.colors.pollOptions[colorKey];
        }),
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{data.poll.title}</h1>
          {data.poll.description && (
            <p className="text-gray-600 mb-4">{data.poll.description}</p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-blue-700">Total Votes</h3>
              <p className="text-2xl font-bold text-blue-900">{data.totalVotes}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-green-700">Status</h3>
              <p className="text-2xl font-bold text-green-900 capitalize">{data.poll.status}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-purple-700">Created</h3>
              <p className="text-2xl font-bold text-purple-900">
                {new Date(data.poll.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Vote Distribution</h2>
            <div className="h-80">
              <Bar
                data={barChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: false,
                    },
                  },
                }}
              />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Vote Percentage</h2>
            <div className="h-80">
              <Doughnut
                data={doughnutChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'right',
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 