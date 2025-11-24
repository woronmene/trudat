import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin-auth';

export default async function AdminSecurityPage() {
  const admin = await getAdminSession();
  
  if (!admin) {
    redirect('/');
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Security Management</h1>
      
      <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Security Overview</h2>
        <p style={{ color: '#9ca3af', marginBottom: '1.5rem' }}>
          Manage security settings, integrations, and monitor system security.
        </p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🔗</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Integrations</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Manage third-party integrations</div>
          </div>
          
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🛡️</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Access Control</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Manage user permissions</div>
          </div>
          
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🔍</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Audit Logs</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>View security audit logs</div>
          </div>
          
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🔐</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>API Keys</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Manage API keys and tokens</div>
          </div>
        </div>
      </div>
    </div>
  );
}
