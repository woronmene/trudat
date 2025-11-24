'use client';

import React, { useState, useEffect } from 'react';
import { FiDollarSign, FiUsers, FiShoppingCart, FiTrendingUp, FiSettings, FiEye, FiDownload, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import MarketplaceTransactionManager from './MarketplaceTransactionManager';

interface MarketplaceStats {
  totalListings: number;
  activeListings: number;
  delistedListings: number;
  biddingListings: number;
  directPurchaseListings: number;
  totalTransactions: number;
  completedTransactions: number;
  totalRevenue: number;
  totalPayouts: number;
  averageTransactionValue: number;
  topSellers: Array<{
    id: string;
    username: string;
    totalSales: number;
    transactionCount: number;
  }>;
}

export default function MarketplaceAdminDashboard() {
  const [stats, setStats] = useState<MarketplaceStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTransactionManager, setShowTransactionManager] = useState(false);
  const [marketplaceEnabled, setMarketplaceEnabled] = useState(false);
  const [toggleLoading, setToggleLoading] = useState(false);

  useEffect(() => {
    fetchMarketplaceStats();
    fetchMarketplaceFeatureFlag();
  }, []);

  const fetchMarketplaceStats = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/marketplace/stats');
      const data = await response.json();
      
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching marketplace stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMarketplaceFeatureFlag = async () => {
    try {
      const response = await fetch('/api/admin/platform/feature-flags');
      const data = await response.json();
      
      if (data.featureFlags) {
        const marketplaceFlag = data.featureFlags.find((flag: any) => flag.name === 'MARKETPLACE_ENABLED');
        if (marketplaceFlag) {
          setMarketplaceEnabled(marketplaceFlag.isEnabled);
        }
      }
    } catch (error) {
      console.error('Error fetching marketplace feature flag:', error);
    }
  };

  const toggleMarketplaceFeature = async () => {
    try {
      setToggleLoading(true);
      
      // Find the marketplace flag ID first
      const response = await fetch('/api/admin/platform/feature-flags');
      const data = await response.json();
      
      if (data.featureFlags) {
        const marketplaceFlag = data.featureFlags.find((flag: any) => flag.name === 'MARKETPLACE_ENABLED');
        if (marketplaceFlag) {
          const toggleResponse = await fetch(`/api/admin/platform/feature-flags/${marketplaceFlag.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isEnabled: !marketplaceEnabled })
          });
          
          if (toggleResponse.ok) {
            setMarketplaceEnabled(!marketplaceEnabled);
            alert(`Marketplace feature ${!marketplaceEnabled ? 'enabled' : 'disabled'} successfully!`);
          } else {
            alert('Failed to toggle marketplace feature');
          }
        }
      }
    } catch (error) {
      console.error('Error toggling marketplace feature:', error);
      alert('Error toggling marketplace feature');
    } finally {
      setToggleLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 bg-slate-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4 border-blue-500"></div>
          <div className="text-white">Loading marketplace statistics...</div>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <div className="text-red-400">Failed to load marketplace statistics</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Feature Flag Toggle */}
      <div className="bg-gray-800 rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">Marketplace Feature Control</h3>
            <p className="text-gray-300 text-sm">
              Toggle the marketplace feature on/off for all users. When disabled, users will see a "Coming Soon" page.
            </p>
          </div>
          <button
            onClick={toggleMarketplaceFeature}
            disabled={toggleLoading}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              marketplaceEnabled 
                ? 'bg-green-600 hover:bg-green-700 text-white' 
                : 'bg-red-600 hover:bg-red-700 text-white'
            } ${toggleLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {toggleLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            ) : marketplaceEnabled ? (
              <FiToggleRight size={20} />
            ) : (
              <FiToggleLeft size={20} />
            )}
            <span>{marketplaceEnabled ? 'Enabled' : 'Disabled'}</span>
          </button>
        </div>
        <div className="mt-3 text-sm text-gray-400">
          Current Status: <span className={`font-medium ${marketplaceEnabled ? 'text-green-400' : 'text-red-400'}`}>
            {marketplaceEnabled ? 'Marketplace is LIVE' : 'Marketplace is DISABLED'}
          </span>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <FiShoppingCart className="text-white mr-3" size={24} />
            <div>
              <div className="text-blue-100 text-sm">Total Listings</div>
              <div className="text-white text-2xl font-bold">{stats.totalListings}</div>
              <div className="text-blue-200 text-xs">{stats.activeListings} active</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <FiDollarSign className="text-white mr-3" size={24} />
            <div>
              <div className="text-green-100 text-sm">Total Revenue</div>
              <div className="text-white text-2xl font-bold">{formatCurrency(stats.totalRevenue)}</div>
              <div className="text-green-200 text-xs">{formatCurrency(stats.averageTransactionValue)} avg</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <FiUsers className="text-white mr-3" size={24} />
            <div>
              <div className="text-purple-100 text-sm">Total Transactions</div>
              <div className="text-white text-2xl font-bold">{stats.totalTransactions}</div>
              <div className="text-purple-200 text-xs">{stats.completedTransactions} completed</div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 rounded-lg shadow-lg">
          <div className="flex items-center">
            <FiTrendingUp className="text-white mr-3" size={24} />
            <div>
              <div className="text-orange-100 text-sm">Seller Payouts</div>
              <div className="text-white text-2xl font-bold">{formatCurrency(stats.totalPayouts)}</div>
              <div className="text-orange-200 text-xs">50% default split</div>
            </div>
          </div>
        </div>
      </div>

      {/* Listing Type Breakdown */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Listing Type Breakdown</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-700 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-gray-300 text-sm">Bidding Listings</div>
                <div className="text-white text-2xl font-bold">{stats.biddingListings}</div>
                <div className="text-gray-400 text-xs">eBay-style with minimum offer</div>
              </div>
              <FiShoppingCart className="text-blue-400" size={24} />
            </div>
          </div>
          
          <div className="bg-gray-700 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-gray-300 text-sm">Direct Purchase</div>
                <div className="text-white text-2xl font-bold">{stats.directPurchaseListings}</div>
                <div className="text-gray-400 text-xs">Fixed price only</div>
              </div>
              <FiDollarSign className="text-green-400" size={24} />
            </div>
          </div>
          
          <div className="bg-gray-700 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-gray-300 text-sm">Delisted</div>
                <div className="text-white text-2xl font-bold">{stats.delistedListings}</div>
                <div className="text-gray-400 text-xs">Removed by sellers</div>
              </div>
              <FiUsers className="text-red-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => setShowTransactionManager(true)}
            className="flex items-center justify-center p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <FiSettings className="mr-2" size={20} />
            Manage Transactions
          </button>
          
          <button
            onClick={() => window.open('/api/admin/marketplace/export', '_blank')}
            className="flex items-center justify-center p-4 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
          >
            <FiDownload className="mr-2" size={20} />
            Export Data
          </button>
          
          <button
            onClick={() => window.open('/admin/marketplace/analytics', '_blank')}
            className="flex items-center justify-center p-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            <FiTrendingUp className="mr-2" size={20} />
            View Analytics
          </button>
        </div>
      </div>

      {/* Top Sellers */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Top Sellers</h3>
        <div className="space-y-3">
          {stats.topSellers.slice(0, 5).map((seller, index) => (
            <div key={seller.id} className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                  {index + 1}
                </div>
                <div>
                  <div className="text-white font-medium">{seller.username}</div>
                  <div className="text-gray-400 text-sm">{seller.transactionCount} transactions</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-white font-semibold">{formatCurrency(seller.totalSales)}</div>
                <div className="text-gray-400 text-sm">Total Sales</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Platform Split Information */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Platform Split Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-700 p-4 rounded-lg">
            <h4 className="text-lg font-medium text-white mb-2">Default Split</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-300">Platform Fee:</span>
                <span className="text-white font-medium">50%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-300">Seller Payout:</span>
                <span className="text-white font-medium">50%</span>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-700 p-4 rounded-lg">
            <h4 className="text-lg font-medium text-white mb-2">Admin Override</h4>
            <div className="text-sm text-gray-300">
              Finance Admins can override the default 50/50 split for individual transactions or bulk operations.
              All overrides are logged for audit purposes.
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Manager Modal */}
      {showTransactionManager && (
        <MarketplaceTransactionManager onClose={() => setShowTransactionManager(false)} />
      )}
    </div>
  );
}
