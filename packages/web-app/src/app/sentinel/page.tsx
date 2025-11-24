'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// SENTINEL MODE: Set to false to disable sentinel functionality during development
const SENTINEL_ENABLED = true;

interface SentinelData {
  timestamp: string;
  userAgent: string;
  ipAddress: string;
  referrer: string;
  url: string;
  sessionId: string;
}

const SentinelPage = () => {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [sentinelData, setSentinelData] = useState<SentinelData | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [hasCheckedAuth, setHasCheckedAuth] = useState(false);
  const [disabledFeatures, setDisabledFeatures] = useState<string[]>([]);
  const [featuresLoading, setFeaturesLoading] = useState(true);

  useEffect(() => {
    if (!SENTINEL_ENABLED) {
      setIsLoading(false);
      return;
    }

    const checkAuthorization = async () => {
      try {
        // First, do a quick client-side check
        if (typeof window !== 'undefined') {
          const urlParams = new URLSearchParams(window.location.search);
          const authToken = urlParams.get('auth') || localStorage.getItem('sentinel_auth');
          const expectedToken = 'trudat_sentinel_2025_' + new Date().getFullYear();
          
          // If no token, immediately deny access
          if (!authToken || authToken !== expectedToken) {
            const data: SentinelData = {
              timestamp: new Date().toISOString(),
              userAgent: navigator.userAgent,
              ipAddress: 'Unknown',
              referrer: document.referrer,
              url: window.location.href,
              sessionId: Math.random().toString(36).substring(7)
            };
            
            setSentinelData(data);
            sendAlertEmail(data);
            setIsAuthorized(false);
            setHasCheckedAuth(true);
            setIsLoading(false);
            return;
          }
        }
        
        // Use server-side validation
        const urlParams = new URLSearchParams(window.location.search);
        const response = await fetch('/api/sentinel/validate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ authToken: urlParams.get('auth') || localStorage.getItem('sentinel_auth') }),
        });

        const result = await response.json();
        
        if (result.authorized) {
          setIsAuthorized(true);
          const authToken = urlParams.get('auth') || localStorage.getItem('sentinel_auth');
          localStorage.setItem('sentinel_auth', authToken);
        } else {
          // Unauthorized access detected - send alert immediately
          const data: SentinelData = {
            timestamp: new Date().toISOString(),
            userAgent: navigator.userAgent,
            ipAddress: result.ip || 'Unknown',
            referrer: document.referrer,
            url: window.location.href,
            sessionId: Math.random().toString(36).substring(7)
          };
          
          setSentinelData(data);
          // Send alert without waiting
          sendAlertEmail(data);
        }
      } catch (error) {
        console.error('Sentinel error:', error);
        // On error, assume unauthorized
        const data: SentinelData = {
          timestamp: new Date().toISOString(),
          userAgent: navigator.userAgent,
          ipAddress: 'Unknown',
          referrer: document.referrer,
          url: window.location.href,
          sessionId: Math.random().toString(36).substring(7)
        };
        
        setSentinelData(data);
        sendAlertEmail(data);
      } finally {
        setIsLoading(false);
        setHasCheckedAuth(true);
      }
    };

    // Check authorization
    checkAuthorization();
  }, []);

  // Fetch disabled features when authorized
  useEffect(() => {
    if (isAuthorized) {
      fetchDisabledFeatures();
    }
  }, [isAuthorized]);

  const sendAlertEmail = async (data: SentinelData) => {
    if (emailSent) return;

    try {
      const response = await fetch('/api/sentinel/alert', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setEmailSent(true);
      }
    } catch (error) {
      console.error('Failed to send sentinel alert:', error);
    }
  };

  const fetchDisabledFeatures = async () => {
    try {
      const expectedToken = 'trudat_sentinel_2025_' + new Date().getFullYear();
      const urlParams = new URLSearchParams(window.location.search);
      const authToken = urlParams.get('auth') || localStorage.getItem('sentinel_auth') || expectedToken;
      
      const response = await fetch(`/api/sentinel/disable-feature?auth=${authToken}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setDisabledFeatures(data.disabledFeatures || []);
      }
    } catch (error) {
      console.error('Failed to fetch disabled features:', error);
    } finally {
      setFeaturesLoading(false);
    }
  };

  const handleFeatureAction = async (feature: string, action: 'enable' | 'disable') => {
    try {
      // Get authorization token
      const expectedToken = 'trudat_sentinel_2025_' + new Date().getFullYear();
      const urlParams = new URLSearchParams(window.location.search);
      const authToken = urlParams.get('auth') || localStorage.getItem('sentinel_auth') || expectedToken;
      
      const response = await fetch(`/api/sentinel/disable-feature?auth=${authToken}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ feature, action }),
      });

      if (response.ok) {
        alert(`Feature ${feature} ${action}d successfully`);
        // Refresh the disabled features instead of reloading the page
        await fetchDisabledFeatures();
      } else {
        alert(`Failed to ${action} feature - unauthorized access`);
      }
    } catch (error) {
      console.error(`Failed to ${action} feature:`, error);
      alert(`Failed to ${action} feature`);
    }
  };

  // Show loading state during server-side rendering and initial client load
  if (typeof window === 'undefined' || isLoading || !hasCheckedAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Checking authorization...</p>
        </div>
      </div>
    );
  }

  // Check if sentinel is disabled
  if (!SENTINEL_ENABLED) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-600 mb-4">Sentinel Disabled</h1>
          <p className="text-gray-500">Sentinel mode is currently disabled for development.</p>
        </div>
      </div>
    );
  }



  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h1>
          <p className="text-gray-500">You are not authorized to access this page.</p>
          {sentinelData && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded">
              <p className="text-sm text-red-600">
                Unauthorized access detected and logged.
                {emailSent && ' Alert email sent.'}
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-6">TruDat Sentinel Control</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h2 className="text-xl font-semibold text-blue-800 mb-4">System Status</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Sentinel Mode:</span>
                  <span className="text-green-600 font-semibold">Active</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Last Check:</span>
                  <span className="text-gray-800">{new Date().toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Alerts Sent:</span>
                  <span className="text-red-600 font-semibold">{emailSent ? '1' : '0'}</span>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 p-4 rounded-lg">
              <h2 className="text-xl font-semibold text-yellow-800 mb-4">Feature Control</h2>
              {featuresLoading ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-yellow-600 mx-auto mb-2"></div>
                  <p className="text-sm text-gray-500">Loading feature status...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-semibold text-gray-700">Poll Creation</h3>
                    <div className="flex justify-center">
                      {disabledFeatures.includes('poll_creation') ? (
                        <button
                          onClick={() => handleFeatureAction('poll_creation', 'enable')}
                          className="w-full bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition text-sm"
                        >
                          Enable Poll Creation
                        </button>
                      ) : (
                        <button
                          onClick={() => handleFeatureAction('poll_creation', 'disable')}
                          className="w-full bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition text-sm"
                        >
                          Disable Poll Creation
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-semibold text-gray-700">Comments</h3>
                    <div className="flex justify-center">
                      {disabledFeatures.includes('comments') ? (
                        <button
                          onClick={() => handleFeatureAction('comments', 'enable')}
                          className="w-full bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition text-sm"
                        >
                          Enable Comments
                        </button>
                      ) : (
                        <button
                          onClick={() => handleFeatureAction('comments', 'disable')}
                          className="w-full bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition text-sm"
                        >
                          Disable Comments
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {sentinelData && (
            <div className="mt-6 bg-gray-50 p-4 rounded-lg">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Last Unauthorized Access</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Timestamp:</strong> {new Date(sentinelData.timestamp).toLocaleString()}
                </div>
                <div>
                  <strong>Session ID:</strong> {sentinelData.sessionId}
                </div>
                <div>
                  <strong>URL:</strong> {sentinelData.url}
                </div>
                <div>
                  <strong>Referrer:</strong> {sentinelData.referrer || 'Direct access'}
                </div>
                <div className="md:col-span-2">
                  <strong>User Agent:</strong> {sentinelData.userAgent}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SentinelPage; 