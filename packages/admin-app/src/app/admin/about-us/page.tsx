"use client";
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useEffect, useState } from 'react';

export default function AboutUsEditorPage() {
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
        const res = await fetch(`/api/admin/about-us?lang=${lang}`);
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({ error: 'Failed to load' }));
          throw new Error(errorData.error || 'Failed to load');
        }
        const data = await res.json();
        setContent(data.content || '');
      } catch (e: any) {
        console.error('About Us fetch error:', e);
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
        <p className="text-gray-600">ContentAdmin, SuperAdmin, or OwnerAdmin required.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">About Us Management</h1>
      
      <div className="mb-4">
        <label className="block text-sm font-medium mb-2">Language:</label>
        <select value={lang} onChange={e => setLang(e.target.value)} className="border rounded p-2">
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
          <button disabled={saving} onClick={save} className="bg-black text-white px-4 py-2 rounded disabled:opacity-50 mt-4">
            {saving ? 'Saving...' : 'Save'}
          </button>
          {saved && <p className="text-sm text-green-600">Saved.</p>}
          {error && <p className="text-sm text-red-600">{error}</p>}
        </>
      )}
    </div>
  );
}
