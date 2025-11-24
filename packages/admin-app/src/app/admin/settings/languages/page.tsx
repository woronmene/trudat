"use client";
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useEffect, useState } from 'react';
import { useApiData, useApiMutation } from '@/hooks/useApiData';
import { ApiError } from '@/lib/api-utils';
import { ALL_LANGUAGE_OPTIONS, getLanguageName } from '@/lib/languageConfig';

// Languages will be loaded from API

export default function EnabledLanguagesPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  
  const allowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'ContentAdmin';

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enabled, setEnabled] = useState<string[]>(['English']);
  const [availableLanguages, setAvailableLanguages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!allowed) return;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        // Load available languages and current enabled languages from the same endpoint
        const response = await fetch('/api/admin/platform/languages', { credentials: 'include' });
        
        if (!response.ok) {
          const errorText = await response.text();
          console.error('API Error:', response.status, errorText);
          throw new Error(`Failed to load language data: ${response.status} ${errorText}`);
        }
        
        const data = await response.json();
        console.log('Language API response:', data);

        const availableList: string[] = data?.data?.allLanguages || data?.allLanguages || [];
        const enabledList: string[] = data?.data?.enabledLanguages || data?.enabledLanguages || ['English'];

        console.log('Available languages:', availableList);
        console.log('Enabled languages:', enabledList);

        setAvailableLanguages(availableList);
        setEnabled(enabledList);
      } catch (e: any) {
        setError(e?.message || 'Failed to load language data');
      } finally {
        setLoading(false);
      }
    })();
  }, [authLoading, admin, allowed]);


  async function save() {
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      // Update the system settings that the web-app reads from
      const res = await fetch('/api/admin/platform/languages', { 
        credentials: 'include',
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabledLanguages: enabled })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
        console.error('Save API Error:', res.status, errorData);
        throw new Error(errorData.error || `Failed to save: ${res.status}`);
      }
      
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
        <p className="text-gray-600">OwnerAdmin, SuperAdmin, or ContentAdmin required.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Enabled Languages</h1>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
            {availableLanguages.map((lang) => {
              const checked = enabled.includes(lang);
              const isEnglish = lang === 'English';
              return (
                <label key={lang} className={`flex items-center gap-2 bg-[#2a2f3a] border border-gray-700 rounded px-3 py-2 ${isEnglish ? 'opacity-75' : ''}`}>
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={isEnglish}
                    onChange={(e) => {
                      if (isEnglish) return; // Prevent unchecking English
                      setEnabled((prev) => {
                        if (e.target.checked) return Array.from(new Set([...prev, lang]));
                        return prev.filter((l) => l !== lang);
                      });
                    }}
                  />
                  <span className="text-white">{getLanguageName(lang, false)}{isEnglish ? ' (Required)' : ''}</span>
                </label>
              );
            })}
          </div>
          <button disabled={saving} onClick={save} className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50">
            {saving ? 'Saving...' : 'Save'}
          </button>
          {saved && <p className="text-sm text-green-600 mt-2">Saved.</p>}
          {error && <p className="text-sm text-red-600 mt-2">{error}</p>}

        </>
      )}
    </div>
  );
}


