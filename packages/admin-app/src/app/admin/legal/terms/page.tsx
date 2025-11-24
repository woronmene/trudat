"use client";
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useEffect, useState } from 'react';

export default function TermsEditorPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  
  const allowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'LegalAdmin';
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
        const res = await fetch(`/api/admin/legal?page=terms-of-service&lang=${lang}`);
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({ error: 'Failed to load' }));
          throw new Error(errorData.error || 'Failed to load');
        }
        const data = await res.json();
        setContent(data.content || '');
      } catch (e: any) {
        console.error('Legal content fetch error:', e);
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
      const res = await fetch('/api/$1', { credentials: 'include',
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page: 'terms-of-service', lang, content }),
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
        <p className="text-gray-600">LegalAdmin, SuperAdmin, or OwnerAdmin required.</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-4 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Terms of Service</h1>
        <select className="border rounded p-2" value={lang} onChange={e => setLang(e.target.value)}>
          {['en','es','fr','de','it','pt','ru','ja','zh','hi','sw'].map(l => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Edit Content (HTML):</label>
              <textarea className="border rounded p-2 w-full" rows={20} value={content} onChange={e => setContent(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Preview:</label>
              <div className="border rounded p-4 h-96 overflow-y-auto bg-gray-50 dark:bg-gray-800">
                {content ? (
                  <div dangerouslySetInnerHTML={{ __html: content }} />
                ) : (
                  <p className="text-gray-500">No content to preview</p>
                )}
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <button disabled={saving} onClick={save} className="bg-black text-white px-4 py-2 rounded disabled:opacity-50">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
          {saved && <p className="text-sm text-green-600">Saved.</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </>
      )}
    </div>
  );
}
