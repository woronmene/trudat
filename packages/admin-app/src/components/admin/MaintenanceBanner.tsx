'use client';

import React, { useState, useEffect } from 'react';

export default function MaintenanceBanner() {
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMaintenanceStatus();
    // Check maintenance status every 30 seconds
    const interval = setInterval(fetchMaintenanceStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchMaintenanceStatus = async () => {
    try {
      const response = await fetch('/api/admin/maintenance/status');
      if (response.ok) {
        const data = await response.json();
        setIsMaintenanceMode(data.isMaintenanceMode);
      }
    } catch (error) {
      console.error('Error fetching maintenance status:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !isMaintenanceMode) {
    return null;
  }

  return (
    <div style={{
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      backgroundColor: '#dc2626',
      color: 'white',
      padding: '0.75rem 1rem',
      textAlign: 'center',
      borderBottom: '2px solid #b91c1c',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        fontSize: '0.875rem',
        fontWeight: '600'
      }}>
        <span style={{
          display: 'inline-block',
          width: '8px',
          height: '8px',
          backgroundColor: '#fbbf24',
          borderRadius: '50%',
          animation: 'pulse 2s infinite'
        }}></span>
        <span>⚠️ MAINTENANCE MODE ACTIVE - Platform is under maintenance for regular users</span>
        <span style={{
          display: 'inline-block',
          width: '8px',
          height: '8px',
          backgroundColor: '#fbbf24',
          borderRadius: '50%',
          animation: 'pulse 2s infinite'
        }}></span>
      </div>
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
