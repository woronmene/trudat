import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin-auth';

export default async function AdminPaymentsPage() {
  const admin = await getAdminSession();
  
  if (!admin) {
    redirect('/');
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Payment Management</h1>
      
      <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Payment Overview</h2>
        <p style={{ color: '#9ca3af', marginBottom: '1.5rem' }}>
          Manage subscriptions, transactions, disputes, and financial reports.
        </p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>💳</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Subscriptions</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Manage user subscriptions</div>
          </div>
          
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>💰</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Transactions</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>View payment transactions</div>
          </div>
          
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>⚠️</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Disputes</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Handle payment disputes</div>
          </div>
          
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📊</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Reports</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Financial reports and analytics</div>
          </div>
        </div>
      </div>
    </div>
  );
}
