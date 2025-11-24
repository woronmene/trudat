'use client';

import { useAdminAuth } from '@/contexts/AdminAuthContext';
import MaintenanceModeToggle from '@/components/admin/MaintenanceModeToggle';

export default function MaintenancePage() {
  const { admin, loading: authLoading } = useAdminAuth();
  const isAllowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'SystemAdmin';

  if (!isAllowed) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>Forbidden</h1>
        <p style={{ color: '#9ca3af', marginTop: '0.5rem' }}>Only OwnerAdmin, SuperAdmin, and SystemAdmin can access Maintenance Mode.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem' }}>
            Maintenance Mode Control
          </h1>
          <p style={{ color: '#9ca3af' }}>
            Control the platform's maintenance mode and customize the maintenance page content.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', marginBottom: '1rem' }}>
                Maintenance Mode Toggle
              </h3>
              <MaintenanceModeToggle />
            </div>
            <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', marginBottom: '1rem' }}>
                How it works
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                  <span style={{ flexShrink: 0, width: '1.5rem', height: '1.5rem', backgroundColor: '#1e40af', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: '600', marginRight: '0.75rem', marginTop: '0.125rem' }}>1</span>
                  <p style={{ fontSize: '0.875rem', color: '#d1d5db' }}>When enabled, all users (except admins) will be redirected to the maintenance page</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                  <span style={{ flexShrink: 0, width: '1.5rem', height: '1.5rem', backgroundColor: '#1e40af', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: '600', marginRight: '0.75rem', marginTop: '0.125rem' }}>2</span>
                  <p style={{ fontSize: '0.875rem', color: '#d1d5db' }}>Admin routes and API endpoints remain accessible for all admins</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                  <span style={{ flexShrink: 0, width: '1.5rem', height: '1.5rem', backgroundColor: '#1e40af', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: '600', marginRight: '0.75rem', marginTop: '0.125rem' }}>3</span>
                  <p style={{ fontSize: '0.875rem', color: '#d1d5db' }}>When disabled, the platform returns to normal operation immediately</p>
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#451a03', border: '1px solid #92400e', borderRadius: '0.5rem', padding: '1.5rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#fbbf24', marginBottom: '0.5rem' }}>
                ⚠️ Important Notes
              </h3>
              <ul style={{ fontSize: '0.875rem', color: '#fbbf24', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <li>• Only OwnerAdmin, SuperAdmin, and SystemAdmin can toggle maintenance mode</li>
                <li>• Changes take effect immediately across web and mobile platforms</li>
                <li>• All user sessions will be interrupted when maintenance mode is enabled</li>
                <li>• Make sure to disable maintenance mode after completing backend updates</li>
              </ul>
            </div>
          </div>

          <div>
            <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', marginBottom: '1rem' }}>
                Maintenance Content Editor
              </h3>
              <p style={{ color: '#9ca3af', fontSize: '0.875rem' }}>
                Content editor will be available soon.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
