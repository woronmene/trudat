'use client';

import { useState, useEffect } from 'react';

interface Transaction {
  id: string;
  type: string;
  amount: number;
  date: string;
  status: string;
}

export default function FinancialReports() {
  const [reports, setReports] = useState({
    totalRevenue: 0,
    monthlyRevenue: 0,
    subscriptionRevenue: 0,
    marketplaceRevenue: 0,
    expenses: 0,
    netProfit: 0
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30d');

  useEffect(() => {
    // TODO: Implement real financial data fetching
    setLoading(false);
  }, [dateRange]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Financial Reports</h1>
          <p className="text-slate-300 mt-2">Revenue, expenses, and financial analytics</p>
        </div>
        <div className="text-slate-300">Loading financial data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Financial Reports</h1>
          <p className="text-slate-300 mt-2">Revenue, expenses, and financial analytics</p>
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

      {/* Financial Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Revenue</p>
              <p className="text-2xl font-bold text-white">${reports.totalRevenue.toLocaleString()}</p>
            </div>
            <div className="text-3xl">💰</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Monthly Revenue</p>
              <p className="text-2xl font-bold text-white">${reports.monthlyRevenue.toLocaleString()}</p>
            </div>
            <div className="text-3xl">📈</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Net Profit</p>
              <p className="text-2xl font-bold text-white">${reports.netProfit.toLocaleString()}</p>
            </div>
            <div className="text-3xl">💎</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Subscription Revenue</p>
              <p className="text-2xl font-bold text-white">${reports.subscriptionRevenue.toLocaleString()}</p>
            </div>
            <div className="text-3xl">🔄</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Marketplace Revenue</p>
              <p className="text-2xl font-bold text-white">${reports.marketplaceRevenue.toLocaleString()}</p>
            </div>
            <div className="text-3xl">🛍️</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Expenses</p>
              <p className="text-2xl font-bold text-white">${reports.expenses.toLocaleString()}</p>
            </div>
            <div className="text-3xl">💸</div>
          </div>
        </div>
      </div>

      {/* No Data Message */}
      {reports.totalRevenue === 0 && (
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="text-center">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-lg font-semibold text-white mb-2">No Financial Data Available</h3>
            <p className="text-slate-300">
              Financial reports will appear here once payment processing is configured and transactions are recorded.
            </p>
          </div>
        </div>
      )}

      {/* Revenue Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Revenue Breakdown</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Subscriptions</span>
              <span className="text-white font-medium">${reports.subscriptionRevenue.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${(reports.subscriptionRevenue / reports.totalRevenue) * 100}%` }}
              ></div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-slate-300">Marketplace</span>
              <span className="text-white font-medium">${reports.marketplaceRevenue.toLocaleString()}</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full" 
                style={{ width: `${(reports.marketplaceRevenue / reports.totalRevenue) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Profit Margin</h3>
          <div className="text-center">
            <div className="text-4xl font-bold text-white mb-2">
              {((reports.netProfit / reports.totalRevenue) * 100).toFixed(1)}%
            </div>
            <div className="text-slate-400">Net Profit Margin</div>
            <div className="mt-4 text-sm text-slate-300">
              Revenue: ${reports.totalRevenue.toLocaleString()}<br/>
              Expenses: ${reports.expenses.toLocaleString()}<br/>
              Profit: ${reports.netProfit.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Transactions</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300">Transaction ID</th>
                <th className="text-left py-3 px-4 text-slate-300">Type</th>
                <th className="text-left py-3 px-4 text-slate-300">Amount</th>
                <th className="text-left py-3 px-4 text-slate-300">Date</th>
                <th className="text-left py-3 px-4 text-slate-300">Status</th>
              </tr>
            </thead>
            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-slate-400">
                    No transactions found
                  </td>
                </tr>
              ) : (
                transactions.map((txn: any) => (
                  <tr key={txn.id} className="border-b border-slate-700/50">
                    <td className="py-3 px-4 text-white">{txn.id}</td>
                    <td className="py-3 px-4 text-white">{txn.type}</td>
                    <td className={`py-3 px-4 font-medium ${
                      txn.amount < 0 ? 'text-red-400' : 'text-green-400'
                    }`}>
                      ${Math.abs(txn.amount)}
                    </td>
                    <td className="py-3 px-4 text-slate-300">{txn.date}</td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-600/20 text-green-400">
                        {txn.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Financial Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Revenue Trend</h3>
          <div className="h-64 flex items-center justify-center text-slate-400">
            📊 Chart placeholder - Revenue over time
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Expense Breakdown</h3>
          <div className="h-64 flex items-center justify-center text-slate-400">
            📊 Chart placeholder - Expense categories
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
