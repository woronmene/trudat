import React, { useState, useEffect } from 'react';
import { FiClock, FiPlay, FiPause, FiRefreshCw, FiSave, FiAlertCircle } from 'react-icons/fi';

interface CronSettings {
  keyDate: {
    firstRunTime: string;
    secondRunTime: string;
  };
  qualityScore: {
    firstRunTime: string;
    secondRunTime: string;
  };
  analytics: {
    firstRunTime: string;
    secondRunTime: string;
  };
  birthday: {
    runTime: string;
  };
  ageUpdate: {
    runTime: string;
  };
  marketplaceCleanup: {
    runTime: string;
  };
  subscription: {
    runTime: string;
  };
  markerValidation: {
    runTime: string;
  };
  pollProcessing: {
    runTime: string;
  };
}

interface CronStatus {
  keyDateLastRun?: string;
  qualityScoreLastRun?: string;
  schedulerStatus?: 'running' | 'stopped' | 'error';
}

export default function CronSettings() {
  const [settings, setSettings] = useState<CronSettings>({
    keyDate: { firstRunTime: '02:00', secondRunTime: '14:00' },
    qualityScore: { firstRunTime: '03:00', secondRunTime: '15:00' },
    analytics: { firstRunTime: '06:00', secondRunTime: '18:00' },
    birthday: { runTime: '09:00' },
    ageUpdate: { runTime: '01:00' },
    marketplaceCleanup: { runTime: '23:00' },
    subscription: { runTime: '00:00' },
    markerValidation: { runTime: '04:00' },
    pollProcessing: { runTime: '05:00' }
  });
  const [status, setStatus] = useState<CronStatus>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchSettings();
    fetchStatus();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/cron-settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching cron settings:', error);
    }
  };

  const fetchStatus = async () => {
    try {
      const response = await fetch('/api/admin/cron-status');
      if (response.ok) {
        const data = await response.json();
        setStatus(data);
      }
    } catch (error) {
      console.error('Error fetching cron status:', error);
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    setMessage(null);
    
    try {
      const response = await fetch('/api/admin/cron-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Cron settings updated successfully!' });
      } else {
        throw new Error('Failed to update settings');
      }
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update cron settings' });
    } finally {
      setSaving(false);
    }
  };

  const triggerManualRun = async (jobType: string) => {
    setLoading(true);
    setMessage(null);

    try {
      const endpoints: Record<string, string> = {
        'keyDate': '/api/cron/generate-key-dates',
        'qualityScore': '/api/cron/update-poll-scores',
        'analytics': '/api/cron/process-analytics',
        'birthday': '/api/cron/birthday-notifications',
        'ageUpdate': '/api/cron/update-user-ages',
        'marketplaceCleanup': '/api/cron/marketplace-cleanup',
        'subscription': '/api/cron/subscriptions',
        'markerValidation': '/api/cron/validate-marker-integrity',
        'pollProcessing': '/api/cron/polls'
      };

      const endpoint = endpoints[jobType];
      if (!endpoint) {
        throw new Error(`Unknown job type: ${jobType}`);
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        const data = await response.json();
        setMessage({ 
          type: 'success', 
          text: `${jobType} job triggered successfully!` 
        });
        fetchStatus(); // Refresh status
      } else {
        throw new Error('Failed to trigger job');
      }
    } catch (error) {
      setMessage({ type: 'error', text: `Failed to trigger ${jobType} job` });
    } finally {
      setLoading(false);
    }
  };

  const formatLastRun = (timestamp?: string) => {
    if (!timestamp) return 'Never';
    return new Date(timestamp).toLocaleString();
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'running': return 'text-green-600';
      case 'stopped': return 'text-red-600';
      case 'error': return 'text-yellow-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
          <FiClock className="mr-2" />
          Cron Job Settings
        </h2>

        {message && (
          <div className={`mb-4 p-3 rounded-md ${
            message.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
          }`}>
            {message.text}
          </div>
        )}

        {/* Key Date Generation */}
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Key Date Generation</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Run Time
              </label>
              <input
                type="time"
                value={settings.keyDate.firstRunTime}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  keyDate: { ...prev.keyDate, firstRunTime: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Second Run Time
              </label>
              <input
                type="time"
                value={settings.keyDate.secondRunTime}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  keyDate: { ...prev.keyDate, secondRunTime: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => triggerManualRun('keyDate')}
                disabled={loading}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center"
              >
                {loading ? <FiRefreshCw className="animate-spin mr-2" /> : <FiPlay className="mr-2" />}
                Run Now
              </button>
            </div>
          </div>
        </div>

        {/* Quality Score Updates */}
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Quality Score Updates</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Run Time
              </label>
              <input
                type="time"
                value={settings.qualityScore.firstRunTime}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  qualityScore: { ...prev.qualityScore, firstRunTime: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Second Run Time
              </label>
              <input
                type="time"
                value={settings.qualityScore.secondRunTime}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  qualityScore: { ...prev.qualityScore, secondRunTime: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => triggerManualRun('qualityScore')}
                disabled={loading}
                className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center"
              >
                {loading ? <FiRefreshCw className="animate-spin mr-2" /> : <FiPlay className="mr-2" />}
                Run Now
              </button>
            </div>
          </div>
        </div>

        {/* Analytics Processing */}
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Analytics Processing</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                First Run Time
              </label>
              <input
                type="time"
                value={settings.analytics.firstRunTime}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  analytics: { ...prev.analytics, firstRunTime: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Second Run Time
              </label>
              <input
                type="time"
                value={settings.analytics.secondRunTime}
                onChange={(e) => setSettings(prev => ({
                  ...prev,
                  analytics: { ...prev.analytics, secondRunTime: e.target.value }
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={() => triggerManualRun('analytics')}
                disabled={loading}
                className="w-full bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center"
              >
                {loading ? <FiRefreshCw className="animate-spin mr-2" /> : <FiPlay className="mr-2" />}
                Run Now
              </button>
            </div>
          </div>
        </div>

        {/* Single Run Time Jobs */}
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Daily Jobs</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Birthday Notifications */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Birthday Notifications</h4>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Run Time</label>
                <input
                  type="time"
                  value={settings.birthday.runTime}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    birthday: { runTime: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => triggerManualRun('birthday')}
                disabled={loading}
                className="w-full bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center text-sm"
              >
                {loading ? <FiRefreshCw className="animate-spin mr-2" /> : <FiPlay className="mr-2" />}
                Run Now
              </button>
            </div>

            {/* User Age Updates */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">User Age Updates</h4>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Run Time</label>
                <input
                  type="time"
                  value={settings.ageUpdate.runTime}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    ageUpdate: { runTime: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => triggerManualRun('ageUpdate')}
                disabled={loading}
                className="w-full bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center text-sm"
              >
                {loading ? <FiRefreshCw className="animate-spin mr-2" /> : <FiPlay className="mr-2" />}
                Run Now
              </button>
            </div>

            {/* Marketplace Cleanup */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Marketplace Cleanup</h4>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Run Time</label>
                <input
                  type="time"
                  value={settings.marketplaceCleanup.runTime}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    marketplaceCleanup: { runTime: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => triggerManualRun('marketplaceCleanup')}
                disabled={loading}
                className="w-full bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center text-sm"
              >
                {loading ? <FiRefreshCw className="animate-spin mr-2" /> : <FiPlay className="mr-2" />}
                Run Now
              </button>
            </div>

            {/* Subscription Processing */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Subscription Processing</h4>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Run Time</label>
                <input
                  type="time"
                  value={settings.subscription.runTime}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    subscription: { runTime: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => triggerManualRun('subscription')}
                disabled={loading}
                className="w-full bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center text-sm"
              >
                {loading ? <FiRefreshCw className="animate-spin mr-2" /> : <FiPlay className="mr-2" />}
                Run Now
              </button>
            </div>

            {/* Marker Validation */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Marker Validation</h4>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Run Time</label>
                <input
                  type="time"
                  value={settings.markerValidation.runTime}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    markerValidation: { runTime: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => triggerManualRun('markerValidation')}
                disabled={loading}
                className="w-full bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center text-sm"
              >
                {loading ? <FiRefreshCw className="animate-spin mr-2" /> : <FiPlay className="mr-2" />}
                Run Now
              </button>
            </div>

            {/* Poll Processing */}
            <div className="border rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Poll Processing</h4>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">Run Time</label>
                <input
                  type="time"
                  value={settings.pollProcessing.runTime}
                  onChange={(e) => setSettings(prev => ({
                    ...prev,
                    pollProcessing: { runTime: e.target.value }
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={() => triggerManualRun('pollProcessing')}
                disabled={loading}
                className="w-full bg-green-600 text-white px-3 py-2 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center text-sm"
              >
                {loading ? <FiRefreshCw className="animate-spin mr-2" /> : <FiPlay className="mr-2" />}
                Run Now
              </button>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={saveSettings}
            disabled={saving}
            className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 disabled:opacity-50 flex items-center"
          >
            {saving ? <FiRefreshCw className="animate-spin mr-2" /> : <FiSave className="mr-2" />}
            Save Settings
          </button>
        </div>
      </div>

      {/* Status Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Job Status</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Key Date Generation</h4>
            <p className="text-sm text-gray-600">Last Run: {formatLastRun(status.keyDateLastRun)}</p>
            <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
              <div>
                <label className="block text-gray-700 mb-1">Alert if missed runs (&gt;=)</label>
                <input type="number" className="w-full border rounded-md p-2" placeholder="1" />
              </div>
              <div>
                <label className="block text-gray-700 mb-1">Error rate threshold (%)</label>
                <input type="number" className="w-full border rounded-md p-2" placeholder="5" />
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <button className="px-3 py-1.5 rounded-md bg-blue-600 text-white">Run Now</button>
              <button className="px-3 py-1.5 rounded-md bg-gray-100">Disable</button>
              <button className="px-3 py-1.5 rounded-md bg-gray-100">Enable</button>
            </div>
          </div>
          <div className="border rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Quality Score Updates</h4>
            <p className="text-sm text-gray-600">Last Run: {formatLastRun(status.qualityScoreLastRun)}</p>
            <div className="grid grid-cols-2 gap-2 mt-2 text-sm">
              <div>
                <label className="block text-gray-700 mb-1">Alert if missed runs (&gt;=)</label>
                <input type="number" className="w-full border rounded-md p-2" placeholder="1" />
              </div>
              <div>
                <label className="block text-gray-700 mb-1">Error rate threshold (%)</label>
                <input type="number" className="w-full border rounded-md p-2" placeholder="5" />
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <button className="px-3 py-1.5 rounded-md bg-green-600 text-white">Run Now</button>
              <button className="px-3 py-1.5 rounded-md bg-gray-100">Disable</button>
              <button className="px-3 py-1.5 rounded-md bg-gray-100">Enable</button>
            </div>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center">
            <FiAlertCircle className="mr-2 text-gray-500" />
            <span className="text-sm text-gray-600">
              Scheduler Status: 
              <span className={`ml-1 font-medium ${getStatusColor(status.schedulerStatus)}`}>
                {status.schedulerStatus || 'Unknown'}
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
} 
