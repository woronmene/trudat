'use client';

import { AdminLoginAttempt } from '@prisma/client';
import { useState, useEffect } from 'react';
import Link from 'next/link';

interface RecentActivityProps {
  activities: AdminLoginAttempt[];
}

export default function RecentActivity({ activities: initialActivities }: RecentActivityProps) {
  const [activities, setActivities] = useState(initialActivities);
  const [loading, setLoading] = useState(false);
  const [timeFilter, setTimeFilter] = useState('1h');
  const [pageSize, setPageSize] = useState(50);
  const [stats, setStats] = useState({ totalLogins: 0, totalFailures: 0 });

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/login-activity?timeFilter=${timeFilter}&limit=${pageSize}`);
      if (response.ok) {
        const data = await response.json();
        setActivities(data.activities || []);
        setStats(data.stats || { totalLogins: 0, totalFailures: 0 });
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [timeFilter, pageSize]);

  return (
    <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', color: 'white' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', margin: 0 }}>Recent Login Activity</h2>
        <button
          onClick={fetchActivities}
          disabled={loading}
          style={{
            backgroundColor: '#3b82f6',
            color: 'white',
            padding: '0.5rem 0.75rem',
            borderRadius: '0.375rem',
            border: 'none',
            fontSize: '0.875rem',
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.6 : 1
          }}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Stats counters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#4b5563', borderRadius: '0.375rem' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#10b981' }}>{stats.totalLogins}</div>
          <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Successful</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '1.25rem', fontWeight: '600', color: '#ef4444' }}>{stats.totalFailures}</div>
          <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>Failed</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', alignItems: 'center' }}>
        <div>
          <label style={{ fontSize: '0.75rem', color: '#9ca3af', marginRight: '0.5rem' }}>Time:</label>
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value)}
            style={{
              backgroundColor: '#4b5563',
              color: 'white',
              border: '1px solid #6b7280',
              borderRadius: '0.25rem',
              padding: '0.25rem 0.5rem',
              fontSize: '0.875rem'
            }}
          >
            <option value="15m">Last 15 minutes</option>
            <option value="1h">Last 1 hour</option>
            <option value="24h">Last 24 hours</option>
          </select>
        </div>
        <div>
          <label style={{ fontSize: '0.75rem', color: '#9ca3af', marginRight: '0.5rem' }}>Show:</label>
          <select
            value={pageSize}
            onChange={(e) => setPageSize(Number(e.target.value))}
            style={{
              backgroundColor: '#4b5563',
              color: 'white',
              border: '1px solid #6b7280',
              borderRadius: '0.25rem',
              padding: '0.25rem 0.5rem',
              fontSize: '0.875rem'
            }}
          >
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>

      {/* Activity list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
        {activities.map((activity) => (
          <div key={activity.id} style={{ display: 'flex', alignItems: 'flex-start' }}>
            <div style={{ flexShrink: 0 }}>
              <div style={{ 
                width: '2rem', 
                height: '2rem', 
                borderRadius: '50%', 
                backgroundColor: '#4b5563', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center' 
              }}>
                <span style={{ fontSize: '0.875rem', fontWeight: '500', color: 'white' }}>
                  {activity.email[0].toUpperCase()}
                </span>
              </div>
            </div>
            <div style={{ marginLeft: '0.75rem' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: '500', color: 'white', margin: '0 0 0.25rem 0' }}>
                {activity.email}
              </p>
              <p style={{ fontSize: '0.875rem', color: activity.success ? '#10b981' : '#ef4444', margin: '0 0 0.25rem 0' }}>
                {activity.success ? 'Successful login' : `Failed login: ${activity.reason || 'Invalid credentials'}`}
              </p>
              <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: '0' }}>
                {new Date(activity.createdAt).toLocaleString()}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* View all link */}
      <div style={{ marginTop: '1rem', textAlign: 'center' }}>
        <Link 
          href="/admin/audit" 
          style={{ 
            color: '#3b82f6', 
            textDecoration: 'underline', 
            fontSize: '0.875rem' 
          }}
        >
          View all activity →
        </Link>
      </div>
    </div>
  );
} 
