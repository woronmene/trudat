'use client';

import { useEffect, useState } from 'react';

interface AuditItem {
  id: string;
  action: string;
  adminId: string | null;
  targetType?: string | null;
  targetId?: string | null;
  metadata: any;
  createdAt: string;
}

export default function AuditLogsPage() {
  const [items, setItems] = useState<AuditItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/admin/reports/audit-logs?limit=20');
        if (!res.ok) throw new Error('Failed to load audit logs');
        const data = await res.json();
        setItems(data.items || []);
      } catch (e: any) {
        setError(e?.message || 'Failed to load audit logs');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Audit Logs</h1>
        {error && <div style={{ color: '#fca5a5', marginBottom: '1rem' }}>{error}</div>}
        <div style={{ background: '#111827', borderRadius: 8, padding: '1rem', border: '1px solid #374151' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 2fr 1fr', gap: '0.5rem', padding: '0.5rem 0', color: '#9ca3af', borderBottom: '1px solid #374151' }}>
            <div>Action</div>
            <div>Actor</div>
            <div>Outcome</div>
            <div>Resource</div>
            <div>Time</div>
          </div>
          {loading ? (
            <div style={{ padding: '1rem', color: '#9ca3af' }}>Loading…</div>
          ) : (
            items.map((it) => (
              <div key={it.id} style={{ padding: '0.75rem 0', color: '#e5e7eb', borderBottom: '1px solid #1f2937' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 2fr 1fr', gap: '0.5rem' }}>
                  <div>{it.action}</div>
                  <div>{it.adminId || '—'}</div>
                  <div>{it.metadata?.outcome || '—'}</div>
                  <div>{it.targetType ? `${it.targetType}:${it.targetId ?? ''}` : '—'}</div>
                  <div>{new Date(it.createdAt).toLocaleString()}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}


