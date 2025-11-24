'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface CronStatus {
  keyDateLastRun?: string;
  qualityScoreLastRun?: string;
  schedulerStatus?: 'running' | 'stopped' | 'error';
}

export default function CronJobsCard() {
  const [status, setStatus] = useState<CronStatus>({});
  const [loading, setLoading] = useState(false);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/cron-status');
      if (response.ok) {
        const data = await response.json();
        setStatus(data);
      }
    } catch (error) {
      console.error('Error fetching cron status:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const formatLastRun = (timestamp?: string) => {
    if (!timestamp) return 'Never';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'running': return '#10b981';
      case 'stopped': return '#ef4444';
      case 'error': return '#f59e0b';
      default: return '#6b7280';
    }
  };

  const getNextRuns = () => {
    const now = new Date();
    const nextRuns = [];
    
    // Key Date runs at 02:00 and 14:00
    const keyDate1 = new Date(now);
    keyDate1.setHours(2, 0, 0, 0);
    if (keyDate1 <= now) keyDate1.setDate(keyDate1.getDate() + 1);
    
    const keyDate2 = new Date(now);
    keyDate2.setHours(14, 0, 0, 0);
    if (keyDate2 <= now) keyDate2.setDate(keyDate2.getDate() + 1);
    
    // Quality Score runs at 03:00 and 15:00
    const quality1 = new Date(now);
    quality1.setHours(3, 0, 0, 0);
    if (quality1 <= now) quality1.setDate(quality1.getDate() + 1);
    
    const quality2 = new Date(now);
    quality2.setHours(15, 0, 0, 0);
    if (quality2 <= now) quality2.setDate(quality2.getDate() + 1);
    
    const allRuns = [
      { name: 'Key Date', time: keyDate1 },
      { name: 'Key Date', time: keyDate2 },
      { name: 'Quality Score', time: quality1 },
      { name: 'Quality Score', time: quality2 }
    ].sort((a, b) => a.time.getTime() - b.time.getTime());
    
    return allRuns.slice(0, 3);
  };

  const nextRuns = getNextRuns();

  return (
    <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', color: 'white' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', margin: 0 }}>Cron Jobs</h2>
        <button
          onClick={fetchStatus}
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

      {/* Status indicator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <div
          style={{
            width: '0.75rem',
            height: '0.75rem',
            borderRadius: '50%',
            backgroundColor: getStatusColor(status.schedulerStatus)
          }}
        />
        <span style={{ fontSize: '0.875rem', color: '#d1d5db' }}>
          Scheduler: {status.schedulerStatus || 'Unknown'}
        </span>
      </div>

      {/* Last runs */}
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.875rem', fontWeight: '500', color: '#9ca3af', marginBottom: '0.5rem' }}>Last Runs</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
            <span style={{ color: '#d1d5db' }}>Key Date:</span>
            <span style={{ color: '#9ca3af' }}>{formatLastRun(status.keyDateLastRun)}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
            <span style={{ color: '#d1d5db' }}>Quality Score:</span>
            <span style={{ color: '#9ca3af' }}>{formatLastRun(status.qualityScoreLastRun)}</span>
          </div>
        </div>
      </div>

      {/* Next runs */}
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.875rem', fontWeight: '500', color: '#9ca3af', marginBottom: '0.5rem' }}>Next 3 Runs</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          {nextRuns.map((run, index) => (
            <div key={index} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem' }}>
              <span style={{ color: '#d1d5db' }}>{run.name}:</span>
              <span style={{ color: '#9ca3af' }}>{run.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Manage button */}
      <Link
        href="/admin/cron-settings"
        style={{
          display: 'block',
          backgroundColor: '#2563eb',
          color: 'white',
          padding: '0.75rem',
          borderRadius: '0.375rem',
          textDecoration: 'none',
          textAlign: 'center',
          fontSize: '0.875rem',
          fontWeight: '500',
          transition: 'background-color 0.2s'
        }}
        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
        onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
      >
        Manage CronJobs
      </Link>
    </div>
  );
}
