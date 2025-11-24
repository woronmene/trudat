'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface FeatureStatus {
  marketplace: {
    enabled: boolean;
    adminOnly: boolean;
  };
  maintenance: {
    enabled: boolean;
  };
  languages: {
    enabled: string[];
    available: string[];
  };
}

export default function FeatureStatusDashboard() {
  const [status, setStatus] = useState<FeatureStatus>({
    marketplace: { enabled: false, adminOnly: false },
    maintenance: { enabled: false },
    languages: { enabled: [], available: [] }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchFeatureStatus();
  }, []);

  const fetchFeatureStatus = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch marketplace status
      const marketplaceResponse = await fetch('/api/admin/platform/marketplace-settings', {
        credentials: 'include'
      });
      const marketplaceData = marketplaceResponse.ok ? await marketplaceResponse.json() : { isEnabled: false };

      // Fetch maintenance status
      const maintenanceResponse = await fetch('/api/admin/maintenance/status', {
        credentials: 'include'
      });
      const maintenanceData = maintenanceResponse.ok ? await maintenanceResponse.json() : { isMaintenanceMode: false };

      // Fetch language settings
      const languagesResponse = await fetch('/api/admin/platform/languages', {
        credentials: 'include'
      });
      const languagesData = languagesResponse.ok ? await languagesResponse.json() : { enabledLanguages: [], allLanguages: [] };

      setStatus({
        marketplace: {
          enabled: marketplaceData.isEnabled || false,
          adminOnly: marketplaceData.adminOnly || false
        },
        maintenance: {
          enabled: maintenanceData.isMaintenanceMode || false
        },
        languages: {
          enabled: languagesData.enabledLanguages || languagesData.data?.enabledLanguages || [],
          available: languagesData.allLanguages || languagesData.data?.allLanguages || []
        }
      });
    } catch (error) {
      console.error('Error fetching feature status:', error);
      setError('Failed to load feature status');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Current Web-App Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-gray-400">Loading feature status...</div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-gray-800 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white">Current Web-App Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-red-400">{error}</div>
          <button 
            onClick={fetchFeatureStatus}
            className="mt-2 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
          >
            Retry
          </button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white">Current Web-App Settings</CardTitle>
        <p className="text-sm text-gray-400">Real-time status of platform features</p>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Marketplace Status */}
          <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
            <div>
              <h4 className="text-white font-medium">Marketplace</h4>
              <p className="text-sm text-gray-400">
                {status.marketplace.enabled ? 'Enabled for users' : 'Disabled'}
                {status.marketplace.adminOnly && ' (Admin only)'}
              </p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              status.marketplace.enabled 
                ? 'bg-green-900/20 text-green-400 border border-green-800' 
                : 'bg-red-900/20 text-red-400 border border-red-800'
            }`}>
              {status.marketplace.enabled ? 'Active' : 'Inactive'}
            </div>
          </div>

          {/* Maintenance Mode Status */}
          <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
            <div>
              <h4 className="text-white font-medium">Maintenance Mode</h4>
              <p className="text-sm text-gray-400">
                {status.maintenance.enabled ? 'Users see maintenance page' : 'Normal operation'}
              </p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              status.maintenance.enabled 
                ? 'bg-yellow-900/20 text-yellow-400 border border-yellow-800' 
                : 'bg-green-900/20 text-green-400 border border-green-800'
            }`}>
              {status.maintenance.enabled ? 'Maintenance' : 'Normal'}
            </div>
          </div>

          {/* Languages Status */}
          <div className="flex items-center justify-between p-3 bg-gray-700 rounded-lg">
            <div>
              <h4 className="text-white font-medium">Available Languages</h4>
              <p className="text-sm text-gray-400">
                {status.languages.enabled.length} of {status.languages.available.length} languages enabled
              </p>
              <div className="mt-1">
                <span className="text-xs text-gray-500">Enabled: </span>
                <span className="text-xs text-white">
                  {status.languages.enabled.length > 0 
                    ? status.languages.enabled.join(', ') 
                    : 'None'
                  }
                </span>
              </div>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-medium ${
              status.languages.enabled.length > 0 
                ? 'bg-blue-900/20 text-blue-400 border border-blue-800' 
                : 'bg-gray-900/20 text-gray-400 border border-gray-800'
            }`}>
              {status.languages.enabled.length} Active
            </div>
          </div>

          {/* Refresh Button */}
          <div className="pt-2">
            <button 
              onClick={fetchFeatureStatus}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
            >
              Refresh Status
            </button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
