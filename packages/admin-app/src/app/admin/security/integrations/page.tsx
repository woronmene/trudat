"use client";
import { useEffect, useState } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function IntegrationsPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  
  const allowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'SystemAdmin';
  const [integrations, setIntegrations] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!allowed) return;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/admin/security/integrations', { credentials: 'include' });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed to load');
        const data = await res.json();
        setIntegrations(data.integrations || {});
      } catch (e: any) {
        setError(e?.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    })();
  }, [authLoading, admin, allowed]);

  function updateService(name: string, field: string, value: string) {
    setIntegrations(prev => ({
      ...prev,
      [name]: { ...(prev[name] || {}), [field]: value },
    }));
  }

  async function save() {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch('/api/$1', { credentials: 'include',
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(integrations),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Failed to save');
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    } catch (e: any) {
      setError(e?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  }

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
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Access Denied</h1>
        <p style={{ color: '#9ca3af' }}>Please log in to access this page.</p>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-semibold">Forbidden</h1>
        <p className="text-gray-600">SystemAdmin, SuperAdmin, or OwnerAdmin required.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <h1 className="text-2xl font-semibold">3rd‑Party Integrations</h1>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <>
          <div className="space-y-4">
            {Object.keys(integrations).length === 0 && (
              <p className="text-gray-600">No integrations configured yet.</p>
            )}
            {Object.entries(integrations).map(([name, cfg]) => (
              <div key={name} className="border rounded p-3 space-y-2">
                <h2 className="font-medium">{name}</h2>
                <input className="border rounded p-2 w-full" placeholder="status" value={cfg.status || ''} onChange={e => updateService(name, 'status', e.target.value)} />
                <input className="border rounded p-2 w-full" placeholder="apiKeyMasked" value={cfg.apiKeyMasked || ''} onChange={e => updateService(name, 'apiKeyMasked', e.target.value)} />
              </div>
            ))}
            <div className="border rounded p-3 space-y-2">
              <h2 className="font-medium">Add Integration</h2>
              <input id="svc" className="border rounded p-2 w-full" placeholder="service name" />
              <button onClick={() => {
                const el = document.getElementById('svc') as HTMLInputElement | null;
                if (el && el.value) {
                  setIntegrations(prev => ({ ...prev, [el.value]: { status: 'unknown', apiKeyMasked: '' } }));
                  el.value = '';
                }
              }} className="px-3 py-2 border rounded">Add</button>
            </div>
          </div>
          <button disabled={saving} onClick={save} className="bg-black text-white px-4 py-2 rounded disabled:opacity-50">
            {saving ? 'Saving...' : 'Save'}
          </button>
          {saved && <p className="text-sm text-green-600">Saved.</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </>
      )}
    </div>
  );
}


