import React, { useState, useEffect } from 'react';
import { FiTrendingUp } from 'react-icons/fi';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface VoteData {
  timestamp: string;
  [key: string]: number | string;
}

interface VoteTrendChartProps {
  pollNumber: string;
  selectedDate: Date;
  startDate: Date;
  endDate: Date;
}

export default function VoteTrendChart({ pollNumber, selectedDate, startDate, endDate }: VoteTrendChartProps) {
  const [data, setData] = useState<VoteData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTrendData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `/api/public/polls/${pollNumber}/analytics?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`
        );
        if (response.ok) {
          const analyticsData = await response.json();
          // Transform analytics data to chart format
          const chartData = analyticsData.timeDistribution?.map((point: any) => ({
            timestamp: point.timestamp,
            votes: point.count,
          })) || [];
          setData(chartData);
        } else {
          throw new Error('Failed to fetch trend data');
        }
      } catch (error) {
        console.error('Error fetching trend data:', error);
        setError('Failed to load trend data');
      } finally {
        setIsLoading(false);
      }
    };

    if (pollNumber && pollNumber !== 'all') {
      fetchTrendData();
    }
  }, [pollNumber, startDate, endDate]);

  const formatXAxis = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (error) {
    return (
      <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 text-red-200">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <FiTrendingUp className="w-5 h-5 text-white" />
          <h3 className="text-lg font-medium text-white">Vote Trends</h3>
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 flex items-center justify-center text-white/70">
          Loading trend data...
        </div>
      ) : data.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-white/70">
          No trend data available for this period
        </div>
      ) : (
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis
                dataKey="timestamp"
                tickFormatter={formatXAxis}
                stroke="rgba(255,255,255,0.5)"
                tick={{ fill: 'rgba(255,255,255,0.7)' }}
              />
              <YAxis
                stroke="rgba(255,255,255,0.5)"
                tick={{ fill: 'rgba(255,255,255,0.7)' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(0,0,0,0.8)',
                  border: 'none',
                  borderRadius: '0.5rem',
                  color: 'white'
                }}
                labelStyle={{ color: 'rgba(255,255,255,0.7)' }}
              />
              <Legend
                wrapperStyle={{
                  color: 'rgba(255,255,255,0.7)'
                }}
              />
              <Line
                type="monotone"
                dataKey="votes"
                stroke="hsl(195, 70%, 60%)"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
} 