'use client';

import React, { useState, useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function MaintenanceModeToggle() {
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch current maintenance mode status
    fetchMaintenanceStatus();
  }, []);

  const fetchMaintenanceStatus = async () => {
    try {
      setInitialLoading(true);
      setError(null);
      const response = await fetch('/api/admin/maintenance/status', {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setIsMaintenanceMode(data.isMaintenanceMode);
      } else {
        setError('Failed to fetch maintenance status');
        setIsMaintenanceMode(false);
      }
    } catch (error) {
      console.error('Error fetching maintenance status:', error);
      setError('Failed to fetch maintenance status');
      setIsMaintenanceMode(false);
    } finally {
      setInitialLoading(false);
    }
  };

  const toggleMaintenanceMode = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/maintenance/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ enabled: !isMaintenanceMode }),
      });

      if (response.ok) {
        setIsMaintenanceMode(!isMaintenanceMode);
        console.log(`Maintenance mode is now ${!isMaintenanceMode ? 'enabled' : 'disabled'}`);
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || 'Failed to update maintenance mode');
      }
    } catch (error) {
      console.error('Error toggling maintenance mode:', error);
      setError(error instanceof Error ? error.message : 'Failed to update maintenance mode');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <CardTitle className="text-white">Maintenance Mode</CardTitle>
      </CardHeader>
      <CardContent>
        {initialLoading ? (
          <div className="flex items-center justify-center py-4">
            <div className="text-sm text-gray-400">Loading maintenance status...</div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-300">
                  {isMaintenanceMode 
                    ? 'Maintenance mode is currently enabled. Users will see a maintenance page.'
                    : 'Maintenance mode is disabled. The application is accessible to all users.'
                  }
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={isMaintenanceMode}
                  onCheckedChange={toggleMaintenanceMode}
                  disabled={loading}
                  className="data-[state=checked]:bg-green-600 data-[state=unchecked]:bg-gray-600"
                  style={{
                    backgroundColor: isMaintenanceMode ? '#16a34a' : '#4b5563',
                    border: '2px solid #ffffff',
                    boxShadow: '0 0 0 2px rgba(255, 255, 255, 0.2)'
                  }}
                />
                <span className="text-sm font-medium text-white">
                  {isMaintenanceMode ? 'Enabled' : 'Disabled'}
                </span>
              </div>
            </div>
            {error && (
              <div className="text-sm text-red-400 bg-red-900/20 border border-red-800 rounded p-2">
                {error}
              </div>
            )}
            {loading && (
              <div className="text-sm text-blue-400">
                Updating maintenance mode...
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
