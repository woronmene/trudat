'use client';

import { useState, useEffect } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

interface MarketplaceSettings {
  isEnabled: boolean;
  allowBidding: boolean;
  allowDirectPurchase: boolean;
  platformFeePercentage: number; // This is the platform's share (50% of sale)
  minimumListingPrice: number;
  listingDurationDays: number;
  autoApproveListings: boolean;
  requireVerification: boolean;
  maxListingsPerUser: number;
}

export default function MarketplaceSettings() {
  const { admin, loading: authLoading } = useAdminAuth();
  const [settings, setSettings] = useState<MarketplaceSettings>({
    isEnabled: false,
    allowBidding: true,
    allowDirectPurchase: true,
    platformFeePercentage: 50.0, // 50% platform, 50% seller
    minimumListingPrice: 1.00,
    listingDurationDays: 30,
    autoApproveListings: false,
    requireVerification: true,
    maxListingsPerUser: 10
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isAllowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'ContentAdmin';

  useEffect(() => {
    if (!isAllowed) return;
    fetchSettings();
  }, [authLoading, admin, isAllowed]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch('/api/admin/platform/marketplace-settings', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to load marketplace settings');
      }
      
      const data = await response.json();
      setSettings(data);
    } catch (error) {
      console.error('Error fetching settings:', error);
      setError(error instanceof Error ? error.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    
    try {
      const response = await fetch('/api/admin/platform/marketplace-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(settings),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || 'Failed to save settings');
      }
      
      setSuccess('Marketplace settings updated successfully!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setError(error instanceof Error ? error.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Marketplace Settings</h1>
          <p className="text-slate-300 mt-2">Configure marketplace parameters and policies</p>
        </div>
        <div className="text-slate-300">Loading...</div>
      </div>
    );
  }

  if (!isAllowed) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-white">Marketplace Settings</h1>
          <p className="text-slate-300 mt-2">Configure marketplace parameters and policies</p>
        </div>
        <div className="text-red-400">Access denied. You don't have permission to view this page.</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Marketplace Settings</h1>
        <p className="text-slate-300 mt-2">Configure marketplace parameters and policies</p>
      </div>

      {/* Status Messages */}
      {error && (
        <div className="bg-red-900/20 border border-red-800 text-red-400 px-4 py-3 rounded-md">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-900/20 border border-green-800 text-green-400 px-4 py-3 rounded-md">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Settings */}
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">General Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Enable Marketplace
              </label>
              <input
                type="checkbox"
                checked={settings.isEnabled}
                onChange={(e) => setSettings({...settings, isEnabled: e.target.checked})}
                className="w-4 h-4 text-blue-600 bg-slate-700 border-slate-600 rounded focus:ring-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1">
                When enabled, users can buy and sell polls on the marketplace
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Platform Share (%)
              </label>
              <input
                type="number"
                value={settings.platformFeePercentage}
                onChange={(e) => setSettings({...settings, platformFeePercentage: parseFloat(e.target.value)})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                step="0.1"
                min="0"
                max="100"
              />
              <p className="text-xs text-slate-400 mt-1">
                Platform's share of each sale (currently set to 50% - seller gets the remaining 50%)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Minimum Listing Price ($)
              </label>
              <input
                type="number"
                value={settings.minimumListingPrice}
                onChange={(e) => setSettings({...settings, minimumListingPrice: parseFloat(e.target.value)})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                step="0.01"
                min="0"
              />
              <p className="text-xs text-slate-400 mt-1">
                Minimum price users can set for their poll listings
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Listing Duration (Days)
              </label>
              <input
                type="number"
                value={settings.listingDurationDays}
                onChange={(e) => setSettings({...settings, listingDurationDays: parseInt(e.target.value)})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="1"
                max="365"
              />
              <p className="text-xs text-slate-400 mt-1">
                How long listings remain active before expiring
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Max Listings Per User
              </label>
              <input
                type="number"
                value={settings.maxListingsPerUser}
                onChange={(e) => setSettings({...settings, maxListingsPerUser: parseInt(e.target.value)})}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="1"
                max="100"
              />
              <p className="text-xs text-slate-400 mt-1">
                Maximum number of active listings a user can have
              </p>
            </div>
          </div>
        </div>

        {/* Listing Types */}
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Listing Types</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Allow Bidding
              </label>
              <input
                type="checkbox"
                checked={settings.allowBidding}
                onChange={(e) => setSettings({...settings, allowBidding: e.target.checked})}
                className="w-4 h-4 text-blue-600 bg-slate-700 border-slate-600 rounded focus:ring-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1">
                Allow users to create auction-style listings with bidding
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Allow Direct Purchase
              </label>
              <input
                type="checkbox"
                checked={settings.allowDirectPurchase}
                onChange={(e) => setSettings({...settings, allowDirectPurchase: e.target.checked})}
                className="w-4 h-4 text-blue-600 bg-slate-700 border-slate-600 rounded focus:ring-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1">
                Allow users to create fixed-price listings for immediate purchase
              </p>
            </div>
          </div>
        </div>

        {/* Approval Settings */}
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Approval Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Auto-approve Listings
              </label>
              <input
                type="checkbox"
                checked={settings.autoApproveListings}
                onChange={(e) => setSettings({...settings, autoApproveListings: e.target.checked})}
                className="w-4 h-4 text-blue-600 bg-slate-700 border-slate-600 rounded focus:ring-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1">
                Automatically approve new listings without manual review
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Require User Verification
              </label>
              <input
                type="checkbox"
                checked={settings.requireVerification}
                onChange={(e) => setSettings({...settings, requireVerification: e.target.checked})}
                className="w-4 h-4 text-blue-600 bg-slate-700 border-slate-600 rounded focus:ring-blue-500"
              />
              <p className="text-xs text-slate-400 mt-1">
                Only allow verified users to create marketplace listings
              </p>
            </div>
          </div>
        </div>

        {/* Current Status */}
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Current Status</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Marketplace Status:</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${
                settings.isEnabled 
                  ? 'bg-green-900/20 text-green-400 border border-green-800' 
                  : 'bg-red-900/20 text-red-400 border border-red-800'
              }`}>
                {settings.isEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Platform Share:</span>
              <span className="text-white font-medium">{settings.platformFeePercentage}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Seller Share:</span>
              <span className="text-white font-medium">{100 - settings.platformFeePercentage}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Min Listing Price:</span>
              <span className="text-white font-medium">${settings.minimumListingPrice}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Max Listings Per User:</span>
              <span className="text-white font-medium">{settings.maxListingsPerUser}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-4">
        <button
          onClick={fetchSettings}
          className="px-4 py-2 bg-slate-700 text-white rounded-md hover:bg-slate-600 transition-colors"
        >
          Reset Changes
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}