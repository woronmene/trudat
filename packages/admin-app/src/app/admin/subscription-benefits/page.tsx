"use client";
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useEffect, useState } from 'react';

export default function SubscriptionBenefitsEditorPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  const allowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'ContentAdmin';
  const [lang, setLang] = useState('en');
  const [content, setContent] = useState('');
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
        const res = await fetch(`/api/admin/subscription-benefits?lang=${lang}`, {
          credentials: 'include'
        });
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({ error: 'Failed to load' }));
          throw new Error(errorData.error || 'Failed to load');
        }
        const data = await res.json();
        setContent(data.content || '');
      } catch (e: any) {
        console.error('Subscription benefits fetch error:', e);
        setError(e?.message || 'Failed to load');
        setContent(''); // Set empty content on error
      } finally {
        setLoading(false);
      }
    })();
  }, [allowed, lang]);

  async function save() {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch('/api/admin/subscription-benefits', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang, content }),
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

  if (authLoading) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: '3rem', height: '3rem', border: '2px solid #4b5563', borderTop: '2px solid #3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      </div>
    );
  }

  if (!admin) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Subscription Benefits</h1>
        <p style={{ color: '#9ca3af' }}>Please log in to access this page.</p>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Forbidden</h1>
        <p style={{ color: '#9ca3af' }}>ContentAdmin, SuperAdmin, or OwnerAdmin required.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Subscription Benefits Management</h1>
      
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'white' }}>Language:</label>
        <select 
          value={lang} 
          onChange={e => setLang(e.target.value)} 
          style={{
            padding: '0.75rem',
            backgroundColor: '#374151',
            border: '1px solid #4b5563',
            borderRadius: '0.375rem',
            color: 'white',
            fontSize: '0.875rem'
          }}
        >
          <option value="en">English</option>
          <option value="es">Spanish</option>
          <option value="fr">French</option>
          <option value="de">German</option>
          <option value="zh">Chinese</option>
          <option value="it">Italian</option>
          <option value="pt">Portuguese</option>
          <option value="ru">Russian</option>
          <option value="ja">Japanese</option>
          <option value="ko">Korean</option>
          <option value="ar">Arabic</option>
          <option value="hi">Hindi</option>
          <option value="pidgin">Pidgin</option>
          <option value="sw">Swahili</option>
        </select>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>Loading...</div>
      ) : (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'white' }}>Edit Content (HTML):</label>
              <textarea 
                style={{
                  width: '100%',
                  padding: '0.75rem',
                  backgroundColor: '#374151',
                  border: '1px solid #4b5563',
                  borderRadius: '0.375rem',
                  color: 'white',
                  fontSize: '0.875rem',
                  fontFamily: 'monospace'
                }}
                rows={20} 
                value={content} 
                onChange={e => setContent(e.target.value)} 
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem', color: 'white' }}>Preview:</label>
              <div style={{
                border: '1px solid #4b5563',
                borderRadius: '0.375rem',
                padding: '1rem',
                height: '24rem',
                overflowY: 'auto',
                backgroundColor: '#1f2937'
              }}>
                {content ? (
                  <div dangerouslySetInnerHTML={{ __html: content }} />
                ) : (
                  <p style={{ color: '#6b7280' }}>No content to preview</p>
                )}
              </div>
            </div>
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
              cursor: 'pointer',
              fontSize: '0.875rem',
              fontWeight: '500',
              marginTop: '1rem',
              opacity: saving ? 0.5 : 1
            }}
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
          {saved && <p style={{ fontSize: '0.875rem', color: '#10b981', marginTop: '0.5rem' }}>Saved.</p>}
          {error && <p style={{ fontSize: '0.875rem', color: '#ef4444', marginTop: '0.5rem' }}>{error}</p>}
        </>
      )}
    </div>
  );
}
