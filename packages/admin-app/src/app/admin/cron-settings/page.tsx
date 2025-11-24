'use client';

import { useAdminAuth } from '@/contexts/AdminAuthContext';
import CronSettings from '@/components/admin/CronSettings';

export default function CronSettingsPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  
  const isAllowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'SystemAdmin';

  if (authLoading) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem' }}>
            Cron Settings
          </h1>
          <p style={{ color: '#9ca3af' }}>
            Manage scheduled tasks and automated processes.
          </p>
          <div className="text-slate-300 mt-4">Loading...</div>
        </div>
      </div>
    );
  }

  if (!isAllowed) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem' }}>
            Cron Settings
          </h1>
          <p style={{ color: '#9ca3af' }}>
            Manage scheduled tasks and automated processes.
          </p>
          <div className="text-red-400 mt-4">Access denied. You need System Admin or higher privileges.</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem' }}>
            Cron Settings
          </h1>
          <p style={{ color: '#9ca3af' }}>
            Manage scheduled tasks and automated processes for the platform.
          </p>
        </div>
        
        <CronSettings />
      </div>
    </div>
  );
} 
