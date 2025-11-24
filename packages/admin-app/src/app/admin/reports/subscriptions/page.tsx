'use client';

import { useState, useEffect } from 'react';

interface SubscriptionData {
  plan: string;
  count: number;
  revenue: number;
  churnRate: number;
}

export default function SubscriptionReports() {
  const [reports, setReports] = useState({
    totalSubscriptions: 0,
    activeSubscriptions: 0,
    cancelledSubscriptions: 0,
    newSubscriptions: 0,
    churnRate: 0,
    mrr: 0
  });
  const [subscriptionData, setSubscriptionData] = useState<SubscriptionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');

  useEffect(() => {
    // Simulate loading subscription report data
    setTimeout(() => {
      setReports({
        totalSubscriptions: 1247,
        activeSubscriptions: 1156,
        cancelledSubscriptions: 91,
        newSubscriptions: 156,
        churnRate: 3.2,
        mrr: 45230.50
      });
      setSubscriptionData([
        { plan: 'Basic', count: 456, revenue: 4554.44, churnRate: 2.1 },
        { plan: 'Premium', count: 623, revenue: 18677.77, churnRate: 3.8 },
        { plan: 'Pro', count: 77, revenue: 3849.23, churnRate: 1.3 }
      ]);
      setLoading(false);
    }, 1000);
  }, [dateRange]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Subscription Reports</h1>
          <p className="text-slate-300 mt-2">Subscription analytics and performance metrics</p>
        </div>
        <div className="text-slate-300">Loading subscription data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Subscription Reports</h1>
          <p className="text-slate-300 mt-2">Subscription analytics and performance metrics</p>
        </div>
        <select
          value={dateRange}
          onChange={(e) => setDateRange(e.target.value)}
          className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="1y">Last Year</option>
        </select>
      </div>

      {/* Subscription Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Subscriptions</p>
              <p className="text-2xl font-bold text-white">{reports.totalSubscriptions.toLocaleString()}</p>
            </div>
            <div className="text-3xl">📊</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Active Subscriptions</p>
              <p className="text-2xl font-bold text-white">{reports.activeSubscriptions.toLocaleString()}</p>
            </div>
            <div className="text-3xl">✅</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Monthly Recurring Revenue</p>
              <p className="text-2xl font-bold text-white">${reports.mrr.toLocaleString()}</p>
            </div>
            <div className="text-3xl">💰</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">New Subscriptions</p>
              <p className="text-2xl font-bold text-white">{reports.newSubscriptions.toLocaleString()}</p>
            </div>
            <div className="text-3xl">🆕</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Cancelled</p>
              <p className="text-2xl font-bold text-white">{reports.cancelledSubscriptions.toLocaleString()}</p>
            </div>
            <div className="text-3xl">❌</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Churn Rate</p>
              <p className="text-2xl font-bold text-white">{reports.churnRate}%</p>
            </div>
            <div className="text-3xl">📉</div>
          </div>
        </div>
      </div>

      {/* Plan Performance */}
      <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
        <h3 className="text-lg font-semibold text-white mb-4">Plan Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300">Plan</th>
                <th className="text-left py-3 px-4 text-slate-300">Subscribers</th>
                <th className="text-left py-3 px-4 text-slate-300">Monthly Revenue</th>
                <th className="text-left py-3 px-4 text-slate-300">Churn Rate</th>
                <th className="text-left py-3 px-4 text-slate-300">Avg. Revenue per User</th>
              </tr>
            </thead>
            <tbody>
              {subscriptionData.map((plan: any) => (
                <tr key={plan.plan} className="border-b border-slate-700/50">
                  <td className="py-3 px-4 text-white font-medium">{plan.plan}</td>
                  <td className="py-3 px-4 text-white">{plan.count.toLocaleString()}</td>
                  <td className="py-3 px-4 text-white">${plan.revenue.toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      plan.churnRate < 3 ? 'bg-green-600/20 text-green-400' :
                      plan.churnRate < 5 ? 'bg-yellow-600/20 text-yellow-400' :
                      'bg-red-600/20 text-red-400'
                    }`}>
                      {plan.churnRate}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-white">
                    ${(plan.revenue / plan.count).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subscription Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Subscription Growth</h3>
          <div className="h-64 flex items-center justify-center text-slate-400">
            📊 Chart placeholder - Subscription growth over time
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Churn Analysis</h3>
          <div className="h-64 flex items-center justify-center text-slate-400">
            📊 Chart placeholder - Churn rate trends
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Revenue by Plan</h3>
          <div className="h-64 flex items-center justify-center text-slate-400">
            📊 Chart placeholder - Revenue distribution by plan
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Customer Lifetime Value</h3>
          <div className="h-64 flex items-center justify-center text-slate-400">
            📊 Chart placeholder - CLV analysis
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Retention Metrics</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-300">1 Month Retention</span>
              <span className="text-white font-medium">87.3%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">3 Month Retention</span>
              <span className="text-white font-medium">72.1%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">6 Month Retention</span>
              <span className="text-white font-medium">58.9%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">12 Month Retention</span>
              <span className="text-white font-medium">45.2%</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Conversion Metrics</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-300">Free to Paid</span>
              <span className="text-white font-medium">12.5%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Trial Conversion</span>
              <span className="text-white font-medium">23.8%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Plan Upgrades</span>
              <span className="text-white font-medium">8.2%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Plan Downgrades</span>
              <span className="text-white font-medium">3.1%</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Financial Metrics</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-slate-300">ARPU</span>
              <span className="text-white font-medium">$36.25</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">CAC</span>
              <span className="text-white font-medium">$45.80</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">LTV</span>
              <span className="text-white font-medium">$1,132</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">LTV:CAC Ratio</span>
              <span className="text-white font-medium">24.7:1</span>
            </div>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
        <h3 className="text-lg font-semibold text-white mb-4">Export Reports</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30">
            <div className="text-2xl mb-2">📊</div>
            <div className="text-sm font-medium text-white">PDF Report</div>
          </button>
          <button className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30">
            <div className="text-2xl mb-2">📈</div>
            <div className="text-sm font-medium text-white">Excel Export</div>
          </button>
          <button className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30">
            <div className="text-2xl mb-2">📧</div>
            <div className="text-sm font-medium text-white">Email Report</div>
          </button>
          <button className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30">
            <div className="text-2xl mb-2">⚙️</div>
            <div className="text-sm font-medium text-white">Schedule Report</div>
          </button>
        </div>
      </div>
    </div>
  );
}
