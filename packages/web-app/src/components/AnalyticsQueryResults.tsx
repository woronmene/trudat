'use client';

import React, { useState, useEffect } from 'react';
import { FiBarChart2, FiPieChart, FiTable, FiDownload, FiEye } from 'react-icons/fi';
import { Bar, Pie } from 'react-chartjs-2';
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
import { AnalyticsQuery } from './AnalyticsQueryBuilder';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface AnalyticsQueryResultsProps {
  pollNumber: string;
  query: AnalyticsQuery;
}

interface QueryResult {
  count: number;
  percentage: number;
  gender?: string;
  ageRange?: string;
  location?: string;
  option?: string;
  date?: string;
  optionColor?: string;
}

interface QueryResponse {
  query: AnalyticsQuery;
  totalVotes: number;
  results: QueryResult[];
  summary: {
    totalFilteredVotes: number;
    totalOriginalVotes: number;
    filterReduction: string;
  };
}

export default function AnalyticsQueryResults({ pollNumber, query }: AnalyticsQueryResultsProps) {
  const [data, setData] = useState<QueryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'table' | 'bar' | 'pie'>('table');

  useEffect(() => {
    const executeQuery = async () => {
      if (!pollNumber || pollNumber === 'all' || !query) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const response = await fetch('/api/analytics/query', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ pollNumber, query }),
        });
        if (!response.ok) {
          const errorText = await response.text();
          console.error('Analytics query error response:', errorText);
          throw new Error(`Failed to execute query: ${response.status} ${errorText}`);
        }
        
        const responseData = await response.json();
        setData(responseData);
      } catch (error) {
        console.error('Error executing query:', error);
        setError(error instanceof Error ? error.message : 'Failed to execute analytics query');
      } finally {
        setIsLoading(false);
      }
    };

    executeQuery();
  }, [pollNumber, query]);

  if (isLoading) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <FiBarChart2 className="w-5 h-5 text-white" />
          <h3 className="text-lg font-semibold text-white">Query Results</h3>
        </div>
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <FiBarChart2 className="w-5 h-5 text-white" />
          <h3 className="text-lg font-semibold text-white">Query Results</h3>
        </div>
        <div className="text-red-400 text-center py-8">
          {error || 'No data available'}
        </div>
      </div>
    );
  }

  const getChartData = () => {
    if (viewMode === 'bar') {
      return {
        labels: data.results.map(result => {
          const labels = [];
          if (result.gender) labels.push(result.gender);
          if (result.ageRange) labels.push(result.ageRange);
          if (result.location) labels.push(result.location);
          if (result.option) labels.push(result.option);
          if (result.date) labels.push(result.date);
          return labels.join(' - ') || 'Unknown';
        }),
        datasets: [{
          label: 'Votes',
          data: data.results.map(result => result.count),
          backgroundColor: data.results.map(result => result.optionColor || '#3B82F6'),
          borderColor: data.results.map(result => result.optionColor || '#3B82F6'),
          borderWidth: 1,
          borderRadius: 4,
        }],
      };
    } else if (viewMode === 'pie') {
      return {
        labels: data.results.map(result => {
          const labels = [];
          if (result.gender) labels.push(result.gender);
          if (result.ageRange) labels.push(result.ageRange);
          if (result.location) labels.push(result.location);
          if (result.option) labels.push(result.option);
          if (result.date) labels.push(result.date);
          return labels.join(' - ') || 'Unknown';
        }),
        datasets: [{
          data: data.results.map(result => result.count),
          backgroundColor: data.results.map(result => result.optionColor || '#3B82F6'),
          borderColor: data.results.map(result => result.optionColor || '#3B82F6'),
          borderWidth: 2,
        }],
      };
    }
    return null;
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: 'white',
        },
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const result = data.results[context.dataIndex];
            return `${context.label}: ${result.count} votes (${result.percentage}%)`;
          },
        },
      },
    },
    scales: viewMode === 'bar' ? {
      y: {
        beginAtZero: true,
        ticks: {
          color: 'white',
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
      x: {
        ticks: {
          color: 'white',
          maxRotation: 45,
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)',
        },
      },
    } : undefined,
  };

  const exportResults = () => {
    const csvContent = [
      // Header
      ['Category', 'Count', 'Percentage'].join(','),
      // Data
      ...data.results.map(result => {
        const category = [];
        if (result.gender) category.push(result.gender);
        if (result.ageRange) category.push(result.ageRange);
        if (result.location) category.push(result.location);
        if (result.option) category.push(result.option);
        if (result.date) category.push(result.date);
        return [category.join(' - ') || 'Unknown', result.count, `${result.percentage}%`].join(',');
      })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-query-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  return (
    <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <FiBarChart2 className="w-5 h-5 text-white" />
          <h3 className="text-lg font-semibold text-white">Query Results</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportResults}
            className="p-2 text-gray-400 hover:text-white transition-colors"
            title="Export Results"
          >
            <FiDownload className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center p-4 bg-white/5 rounded-lg">
          <div className="text-2xl font-bold text-white">{data.totalVotes.toLocaleString()}</div>
          <div className="text-sm text-gray-400">Total Votes</div>
        </div>
        <div className="text-center p-4 bg-white/5 rounded-lg">
          <div className="text-2xl font-bold text-white">{data.results.length}</div>
          <div className="text-sm text-gray-400">Groups</div>
        </div>
        <div className="text-center p-4 bg-white/5 rounded-lg">
          <div className="text-2xl font-bold text-white">{data.summary.filterReduction}</div>
          <div className="text-sm text-gray-400">Filtered Out</div>
        </div>
      </div>

      {/* View Mode Toggle */}
      <div className="flex items-center gap-2 mb-4">
        <span className="text-sm text-gray-400">View:</span>
        <div className="flex bg-white/5 rounded-lg p-1">
          <button
            onClick={() => setViewMode('table')}
            className={`p-2 rounded text-sm font-medium transition-colors ${
              viewMode === 'table'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <FiTable className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('bar')}
            className={`p-2 rounded text-sm font-medium transition-colors ${
              viewMode === 'bar'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <FiBarChart2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('pie')}
            className={`p-2 rounded text-sm font-medium transition-colors ${
              viewMode === 'pie'
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <FiPieChart className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Results Display */}
      {viewMode === 'table' ? (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {data.results.map((result, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3">
                {result.optionColor && (
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: result.optionColor }}
                  />
                )}
                <div className="text-white">
                  {[
                    result.gender,
                    result.ageRange,
                    result.location,
                    result.option,
                    result.date
                  ].filter(Boolean).join(' • ') || 'Unknown'}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-gray-400">{result.count} votes</span>
                <span className="text-sm text-gray-500">{result.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="h-96">
          {viewMode === 'bar' ? (
            <Bar data={getChartData()!} options={chartOptions} />
          ) : (
            <Pie data={getChartData()!} options={chartOptions} />
          )}
        </div>
      )}

      {/* Query Summary */}
      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <h4 className="text-blue-400 font-medium mb-2">Query Summary</h4>
        <div className="text-sm text-gray-300 space-y-1">
          <div>• Original votes: {data.summary.totalOriginalVotes.toLocaleString()}</div>
          <div>• Filtered votes: {data.summary.totalFilteredVotes.toLocaleString()}</div>
          <div>• Data reduction: {data.summary.filterReduction}</div>
          <div>• Grouped by: {query.groupBy?.join(', ') || 'None'}</div>
          <div>• Sorted by: {query.sortBy?.field} ({query.sortBy?.order})</div>
        </div>
      </div>
    </div>
  );
} 