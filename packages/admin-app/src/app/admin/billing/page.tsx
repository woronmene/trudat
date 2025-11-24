'use client';

import { useState, useEffect } from 'react';

interface Invoice {
  id: string;
  customer: string;
  amount: number;
  status: string;
  dueDate: string;
}

export default function BillingManagement() {
  const [billing, setBilling] = useState({
    monthlyRevenue: 0,
    outstandingInvoices: 0,
    totalCustomers: 0,
    churnRate: 0
  });
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // TODO: Implement real billing data fetching
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Billing Management</h1>
          <p className="text-slate-300 mt-2">Manage subscriptions, invoices, and payments</p>
        </div>
        <div className="text-slate-300">Loading billing data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Billing Management</h1>
        <p className="text-slate-300 mt-2">Manage subscriptions, invoices, and payments</p>
      </div>

      {/* Billing Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Monthly Revenue</p>
              <p className="text-2xl font-bold text-white">${billing.monthlyRevenue.toLocaleString()}</p>
            </div>
            <div className="text-3xl">💰</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Outstanding</p>
              <p className="text-2xl font-bold text-white">${billing.outstandingInvoices.toLocaleString()}</p>
            </div>
            <div className="text-3xl">📋</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Customers</p>
              <p className="text-2xl font-bold text-white">{billing.totalCustomers.toLocaleString()}</p>
            </div>
            <div className="text-3xl">👥</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Churn Rate</p>
              <p className="text-2xl font-bold text-white">{billing.churnRate}%</p>
            </div>
            <div className="text-3xl">📉</div>
          </div>
        </div>
      </div>

      {/* No Data Message */}
      {billing.monthlyRevenue === 0 && (
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="text-center">
            <div className="text-4xl mb-4">📊</div>
            <h3 className="text-lg font-semibold text-white mb-2">No Billing Data Available</h3>
            <p className="text-slate-300">
              Billing data will appear here once payment processing is configured and transactions are recorded.
            </p>
          </div>
        </div>
      )}

      {/* Recent Invoices */}
      <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
        <h3 className="text-lg font-semibold text-white mb-4">Recent Invoices</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300">Invoice ID</th>
                <th className="text-left py-3 px-4 text-slate-300">Customer</th>
                <th className="text-left py-3 px-4 text-slate-300">Amount</th>
                <th className="text-left py-3 px-4 text-slate-300">Status</th>
                <th className="text-left py-3 px-4 text-slate-300">Due Date</th>
                <th className="text-left py-3 px-4 text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-slate-400">
                    No invoices found
                  </td>
                </tr>
              ) : (
                invoices.map((invoice: any) => (
                  <tr key={invoice.id} className="border-b border-slate-700/50">
                    <td className="py-3 px-4 text-white">{invoice.id}</td>
                    <td className="py-3 px-4 text-white">{invoice.customer}</td>
                    <td className="py-3 px-4 text-white">${invoice.amount}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        invoice.status === 'Paid' ? 'bg-green-600/20 text-green-400' :
                        invoice.status === 'Pending' ? 'bg-yellow-600/20 text-yellow-400' :
                        'bg-red-600/20 text-red-400'
                      }`}>
                        {invoice.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300">{invoice.dueDate}</td>
                    <td className="py-3 px-4">
                      <button className="text-blue-400 hover:text-blue-300 text-sm">
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Billing Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full p-3 text-left border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30">
              <div className="flex items-center space-x-3">
                <div className="text-xl">📄</div>
                <div>
                  <div className="text-white font-medium">Generate Invoice</div>
                  <div className="text-slate-400 text-sm">Create new invoice for customer</div>
                </div>
              </div>
            </button>
            <button className="w-full p-3 text-left border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30">
              <div className="flex items-center space-x-3">
                <div className="text-xl">💳</div>
                <div>
                  <div className="text-white font-medium">Process Payment</div>
                  <div className="text-slate-400 text-sm">Record manual payment</div>
                </div>
              </div>
            </button>
            <button className="w-full p-3 text-left border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30">
              <div className="flex items-center space-x-3">
                <div className="text-xl">📊</div>
                <div>
                  <div className="text-white font-medium">Revenue Report</div>
                  <div className="text-slate-400 text-sm">Generate financial report</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Billing Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Default Payment Terms (days)
              </label>
              <input
                type="number"
                defaultValue="30"
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Late Fee Rate (%)
              </label>
              <input
                type="number"
                defaultValue="1.5"
                step="0.1"
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Auto-send Reminders
              </label>
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 text-blue-600 bg-slate-700 border-slate-600 rounded focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
