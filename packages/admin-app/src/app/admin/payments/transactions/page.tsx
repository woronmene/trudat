"use client";
import { useEffect, useState } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function TransactionsPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  const allowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'FinanceAdmin';
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!admin || !allowed) {
      setLoading(false);
      return;
    }
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/admin/payments/transactions', {
          credentials: 'include'
        });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed to load');
        const data = await res.json();
        setTransactions(data.transactions || []);
      } catch (e: any) {
        setError(e?.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    })();
  }, [authLoading, admin, allowed]);

  if (authLoading || loading) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#9ca3af' }}>Loading...</div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Transactions</h1>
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
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Payment Transactions</h1>
      
      {loading ? (
        <div style={{ color: '#9ca3af' }}>Loading...</div>
      ) : error ? (
        <div style={{ backgroundColor: '#451a03', border: '1px solid #92400e', padding: '1rem', borderRadius: '0.5rem', color: '#fbbf24' }}>
          {error}
        </div>
      ) : (
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid #4b5563' }}>
                  <th style={{ padding: '0.75rem', color: 'white' }}>ID</th>
                  <th style={{ padding: '0.75rem', color: 'white' }}>Amount</th>
                  <th style={{ padding: '0.75rem', color: 'white' }}>Currency</th>
                  <th style={{ padding: '0.75rem', color: 'white' }}>Status</th>
                  <th style={{ padding: '0.75rem', color: 'white' }}>Created</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id} style={{ borderBottom: '1px solid #4b5563' }}>
                    <td style={{ padding: '0.75rem', color: 'white' }}>{t.id}</td>
                    <td style={{ padding: '0.75rem', color: 'white' }}>{t.amount}</td>
                    <td style={{ padding: '0.75rem', color: '#9ca3af' }}>{t.currency}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <span style={{ 
                        padding: '0.25rem 0.5rem', 
                        borderRadius: '0.25rem', 
                        fontSize: '0.75rem',
                        backgroundColor: t.status === 'completed' ? '#10b981' : t.status === 'pending' ? '#f59e0b' : '#ef4444',
                        color: 'white'
                      }}>
                        {t.status}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem', color: '#9ca3af' }}>{t.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}


