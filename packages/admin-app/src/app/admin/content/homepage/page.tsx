"use client";
import { useEffect, useState } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function HomepageEditorPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  
  const allowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'ContentAdmin';
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      if (!allowed) return;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('/api/admin/content/homepage', { credentials: 'include' });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed to load');
        const data = await res.json();
        setTitle(data.title || '');
        setSubtitle(data.subtitle || '');
      } catch (e: any) {
        setError(e?.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    })();
  }, [authLoading, admin, allowed]);

  async function save() {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch('/api/$1', { credentials: 'include',
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, subtitle }),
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
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>Forbidden</h1>
        <p style={{ color: '#9ca3af', marginTop: '0.5rem' }}>ContentAdmin, SuperAdmin, or OwnerAdmin required.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Homepage Title & Subtitle</h1>
      {loading ? (
        <div style={{ color: '#9ca3af' }}>Loading...</div>
      ) : (
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', maxWidth: '800px' }}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'white' }}>Title</label>
            <input 
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: '0.375rem', 
                border: '1px solid #6b7280', 
                backgroundColor: '#4b5563', 
                color: 'white',
                fontSize: '1rem'
              }} 
              value={title} 
              onChange={e => setTitle(e.target.value)} 
            />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'white' }}>Subtitle</label>
            <textarea 
              style={{ 
                width: '100%', 
                padding: '0.75rem', 
                borderRadius: '0.375rem', 
                border: '1px solid #6b7280', 
                backgroundColor: '#4b5563', 
                color: 'white',
                fontSize: '1rem',
                minHeight: '100px',
                resize: 'vertical'
              }} 
              rows={3} 
              value={subtitle} 
              onChange={e => setSubtitle(e.target.value)} 
            />
          </div>
          <button 
            disabled={saving} 
            onClick={save} 
            style={{
              backgroundColor: '#3b82f6',
              color: 'white',
              padding: '0.75rem 1.5rem',
              borderRadius: '0.375rem',
              border: 'none',
              fontSize: '1rem',
              fontWeight: '500',
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.5 : 1,
              transition: 'all 0.2s'
            }}
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
          {saved && <p style={{ color: '#10b981', fontSize: '0.875rem', marginTop: '0.5rem' }}>Saved.</p>}
          {error && <p style={{ color: '#ef4444', fontSize: '0.875rem', marginTop: '0.5rem' }}>{error}</p>}
        </div>
      )}
    </div>
  );
}


