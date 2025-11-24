"use client";
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function SubscriptionsPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  
  const allowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'FinanceAdmin';
  
  if (authLoading) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#9ca3af' }}>Loading...</div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Access Denied</h1>
        <p style={{ color: '#9ca3af' }}>Please log in to access this page.</p>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>Forbidden</h1>
        <p style={{ color: '#9ca3af', marginTop: '0.5rem' }}>FinanceAdmin, SuperAdmin, or OwnerAdmin required.</p>
      </div>
    );
  }
  
  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Subscription Management</h1>
      
      <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Subscription Overview</h2>
        <p style={{ color: '#9ca3af', marginBottom: '1.5rem' }}>
          Configure subscription tiers, limits, and pricing. Integration with billing provider coming soon.
        </p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🥉</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Bronze</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Basic features</div>
          </div>
          
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🥈</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Silver</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Enhanced features</div>
          </div>
          
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🥇</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Gold</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Premium features</div>
          </div>
          
          <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>💎</div>
            <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Platinum</div>
            <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>All features</div>
          </div>
        </div>
      </div>
    </div>
  );
}


