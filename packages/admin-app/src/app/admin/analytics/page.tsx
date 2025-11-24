'use client';

import { useState, useEffect } from 'react';

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalPolls: 0,
    totalVotes: 0,
    revenue: 0,
    conversionRate: 0
  });
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    // Simulate loading analytics data
    setTimeout(() => {
      setAnalytics({
        totalUsers: 15420,
        activeUsers: 8930,
        totalPolls: 2847,
        totalVotes: 125430,
        revenue: 45230.50,
        conversionRate: 12.5
      });
      setLoading(false);
    }, 1000);
  }, [timeRange]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-slate-300 mt-2">Platform performance and user insights</p>
        </div>
        <div className="text-slate-300">Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Analytics Dashboard</h1>
          <p className="text-slate-300 mt-2">Platform performance and user insights</p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Users</p>
              <p className="text-2xl font-bold text-white">{analytics.totalUsers.toLocaleString()}</p>
            </div>
            <div className="text-3xl">👥</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Active Users</p>
              <p className="text-2xl font-bold text-white">{analytics.activeUsers.toLocaleString()}</p>
            </div>
            <div className="text-3xl">🟢</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Polls</p>
              <p className="text-2xl font-bold text-white">{analytics.totalPolls.toLocaleString()}</p>
            </div>
            <div className="text-3xl">📊</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Votes</p>
              <p className="text-2xl font-bold text-white">{analytics.totalVotes.toLocaleString()}</p>
            </div>
            <div className="text-3xl">🗳️</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Revenue</p>
              <p className="text-2xl font-bold text-white">${analytics.revenue.toLocaleString()}</p>
            </div>
            <div className="text-3xl">💰</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Conversion Rate</p>
              <p className="text-2xl font-bold text-white">{analytics.conversionRate}%</p>
            </div>
            <div className="text-3xl">📈</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">User Growth</h3>
          <div className="h-64 flex items-center justify-center text-slate-400">
            📊 Chart placeholder - User growth over time
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Poll Activity</h3>
          <div className="h-64 flex items-center justify-center text-slate-400">
            📊 Chart placeholder - Poll creation and voting activity
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Revenue Trends</h3>
          <div className="h-64 flex items-center justify-center text-slate-400">
            📊 Chart placeholder - Revenue over time
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Geographic Distribution</h3>
          <div className="h-64 flex items-center justify-center text-slate-400">
            🗺️ Map placeholder - User distribution by location
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30">
            <div className="text-2xl mb-2">📊</div>
            <div className="text-sm font-medium text-white">Export Data</div>
          </button>
          <button className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30">
            <div className="text-2xl mb-2">📧</div>
            <div className="text-sm font-medium text-white">Send Report</div>
          </button>
          <button className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30">
            <div className="text-2xl mb-2">⚙️</div>
            <div className="text-sm font-medium text-white">Configure</div>
          </button>
          <button className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30">
            <div className="text-2xl mb-2">🔄</div>
            <div className="text-sm font-medium text-white">Refresh</div>
          </button>
        </div>
      </div>
    </div>
  );
}
