'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { AlertTriangle, Monitor, Smartphone, X, Clock, MapPin } from 'lucide-react';

interface Session {
  id: string;
  platform: 'web' | 'mobile';
  deviceId?: string;
  userAgent?: string;
  ipAddress?: string;
  lastActive: string;
  expires: string;
  isCurrent: boolean;
}

export default function SessionManager() {
  const { data: session } = useSession();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (session?.user) {
      fetchSessions();
    }
  }, [session]);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/user/sessions');
      if (!response.ok) {
        throw new Error('Failed to fetch sessions');
      }
      const data = await response.json();
      setSessions(data.sessions);
    } catch (err) {
      setError('Failed to load sessions');
      console.error('Error fetching sessions:', err);
    } finally {
      setLoading(false);
    }
  };

  const terminateSession = async (sessionId: string) => {
    try {
      const response = await fetch('/api/user/sessions', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ sessionId }),
      });

      if (!response.ok) {
        throw new Error('Failed to terminate session');
      }

      // Refresh sessions list
      await fetchSessions();
    } catch (err) {
      setError('Failed to terminate session');
      console.error('Error terminating session:', err);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getPlatformIcon = (platform: 'web' | 'mobile') => {
    return platform === 'web' ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />;
  };

  const getPlatformLabel = (platform: 'web' | 'mobile') => {
    return platform === 'web' ? 'Web Browser' : 'Mobile App';
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Active Sessions</h2>
        <p className="text-gray-600">
          Manage your active sessions across different devices and platforms.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No active sessions found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={`p-4 border rounded-lg ${
                session.isCurrent
                  ? 'border-blue-200 bg-blue-50'
                  : 'border-gray-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    {getPlatformIcon(session.platform)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-medium text-gray-900">
                        {getPlatformLabel(session.platform)}
                      </h3>
                      {session.isCurrent && (
                        <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                          Current Session
                        </span>
                      )}
                    </div>
                    
                    <div className="space-y-1 text-sm text-gray-600">
                      {session.ipAddress && (
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-3 h-3" />
                          <span>IP: {session.ipAddress}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>Last active: {formatDate(session.lastActive)}</span>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>Expires: {formatDate(session.expires)}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {!session.isCurrent && (
                  <button
                    onClick={() => terminateSession(session.id)}
                    className="flex-shrink-0 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Terminate session"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-medium text-gray-900 mb-2">Session Limits</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• You can be logged in on 1 web browser at a time</li>
          <li>• You can be logged in on 1 mobile device at a time</li>
          <li>• Sessions automatically expire after 30 days</li>
          <li>• You can terminate sessions from other devices</li>
        </ul>
      </div>
    </div>
  );
}
