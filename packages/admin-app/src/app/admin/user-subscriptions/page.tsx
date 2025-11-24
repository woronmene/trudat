'use client';

import { useState, useEffect } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

interface Subscription {
  id: string;
  userId: string;
  username: string;
  userEmail: string;
  planName: string;
  status: string;
  amount: number;
  nextBillingDate: string | null;
  createdAt: string;
  updatedAt: string;
}

interface SubscriptionStats {
  totalSubscriptions: number;
  activeSubscriptions: number;
  cancelledSubscriptions: number;
  monthlyRevenue: number;
  averageRevenuePerUser: number;
}

export default function UserSubscriptions() {
  const { admin, loading: authLoading } = useAdminAuth();
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [stats, setStats] = useState<SubscriptionStats>({
    totalSubscriptions: 0,
    activeSubscriptions: 0,
    cancelledSubscriptions: 0,
    monthlyRevenue: 0,
    averageRevenuePerUser: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');

  const isAllowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'FinanceAdmin';

  useEffect(() => {
    if (authLoading) return;
    
    if (!isAllowed) {
      setError('Access denied. You need Finance Admin or higher privileges.');
      setLoading(false);
      return;
    }

    fetchSubscriptionData();
  }, [authLoading, admin, isAllowed]);

  const fetchSubscriptionData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/admin/subscriptions', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch subscription data');
      }
      
      const data = await response.json();
      setSubscriptions(data.subscriptions || []);
      setStats(data.stats || {
        totalSubscriptions: 0,
        activeSubscriptions: 0,
        cancelledSubscriptions: 0,
        monthlyRevenue: 0,
        averageRevenuePerUser: 0
      });
    } catch (error) {
      console.error('Error fetching subscription data:', error);
      setError(error instanceof Error ? error.message : 'Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  const filteredSubscriptions = subscriptions.filter(sub => {
    if (filter === 'all') return true;
    return sub.status.toLowerCase() === filter.toLowerCase();
  });

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">User Subscriptions</h1>
          <p className="text-slate-300 mt-2">Manage user subscription plans and billing</p>
        </div>
        <div className="text-slate-300">Loading subscription data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">User Subscriptions</h1>
          <p className="text-slate-300 mt-2">Manage user subscription plans and billing</p>
        </div>
        <div className="bg-red-900/20 border border-red-800 text-red-400 px-4 py-3 rounded-md">
          {error}
        </div>
      </div>
    );
  }

  if (!isAllowed) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">User Subscriptions</h1>
          <p className="text-slate-300 mt-2">Manage user subscription plans and billing</p>
        </div>
        <div className="text-red-400">Access denied. You need Finance Admin or higher privileges.</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">User Subscriptions</h1>
          <p className="text-slate-300 mt-2">Manage user subscription plans and billing</p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Subscriptions</option>
          <option value="active">Active</option>
          <option value="cancelled">Cancelled</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {/* Subscription Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Subscriptions</p>
              <p className="text-2xl font-bold text-white">{stats.totalSubscriptions.toLocaleString()}</p>
            </div>
            <div className="text-3xl">📊</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Active Subscriptions</p>
              <p className="text-2xl font-bold text-white">{stats.activeSubscriptions.toLocaleString()}</p>
            </div>
            <div className="text-3xl">✅</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Cancelled</p>
              <p className="text-2xl font-bold text-white">{stats.cancelledSubscriptions.toLocaleString()}</p>
            </div>
            <div className="text-3xl">❌</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Monthly Revenue</p>
              <p className="text-2xl font-bold text-white">${stats.monthlyRevenue.toLocaleString()}</p>
            </div>
            <div className="text-3xl">💰</div>
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Avg Revenue/User</p>
              <p className="text-2xl font-bold text-white">${stats.averageRevenuePerUser.toFixed(2)}</p>
            </div>
            <div className="text-3xl">📈</div>
          </div>
        </div>
      </div>

      {/* Subscriptions Table */}
      <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
        <h3 className="text-lg font-semibold text-white mb-4">Subscription Details</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-300">Subscription ID</th>
                <th className="text-left py-3 px-4 text-slate-300">User</th>
                <th className="text-left py-3 px-4 text-slate-300">Plan</th>
                <th className="text-left py-3 px-4 text-slate-300">Status</th>
                <th className="text-left py-3 px-4 text-slate-300">Amount</th>
                <th className="text-left py-3 px-4 text-slate-300">Next Billing</th>
                <th className="text-left py-3 px-4 text-slate-300">Created</th>
                <th className="text-left py-3 px-4 text-slate-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubscriptions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 px-4 text-center text-slate-400">
                    No subscriptions found
                  </td>
                </tr>
              ) : (
                filteredSubscriptions.map((sub) => (
                  <tr key={sub.id} className="border-b border-slate-700/50">
                    <td className="py-3 px-4 text-white font-mono text-sm">{sub.id}</td>
                    <td className="py-3 px-4">
                      <div>
                        <div className="text-white font-medium">{sub.username}</div>
                        <div className="text-slate-400 text-sm">{sub.userEmail}</div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-white">{sub.planName}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        sub.status === 'active' ? 'bg-green-600/20 text-green-400' :
                        sub.status === 'cancelled' ? 'bg-red-600/20 text-red-400' :
                        sub.status === 'pending' ? 'bg-yellow-600/20 text-yellow-400' :
                        'bg-gray-600/20 text-gray-400'
                      }`}>
                        {sub.status.charAt(0).toUpperCase() + sub.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-white">${sub.amount.toFixed(2)}</td>
                    <td className="py-3 px-4 text-slate-300">
                      {sub.nextBillingDate ? new Date(sub.nextBillingDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {new Date(sub.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        <button 
                          className="text-blue-400 hover:text-blue-300 text-sm"
                          onClick={() => {/* TODO: Implement view subscription details */}}
                        >
                          View
                        </button>
                        <button 
                          className="text-green-400 hover:text-green-300 text-sm"
                          onClick={() => {/* TODO: Implement edit subscription */}}
                        >
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30"
            onClick={() => {/* TODO: Implement add subscription */}}
          >
            <div className="text-2xl mb-2">➕</div>
            <div className="text-sm font-medium text-white">Add Subscription</div>
          </button>
          <button 
            className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30"
            onClick={() => {/* TODO: Implement export data */}}
          >
            <div className="text-2xl mb-2">📊</div>
            <div className="text-sm font-medium text-white">Export Data</div>
          </button>
          <button 
            className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30"
            onClick={() => {/* TODO: Implement send reminders */}}
          >
            <div className="text-2xl mb-2">📧</div>
            <div className="text-sm font-medium text-white">Send Reminders</div>
          </button>
          <button 
            className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30"
            onClick={() => {/* TODO: Implement manage plans */}}
          >
            <div className="text-2xl mb-2">⚙️</div>
            <div className="text-sm font-medium text-white">Manage Plans</div>
          </button>
        </div>
      </div>
    </div>
  );
}
