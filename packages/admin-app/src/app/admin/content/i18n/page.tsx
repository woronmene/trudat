"use client";
import { useEffect, useState } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';

type Translations = Record<string, Record<string, string>>;

export default function I18nManagerPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  
  const allowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'ContentAdmin';
  const [languages, setLanguages] = useState<string[]>([]);
  const [countries, setCountries] = useState<string[]>([]);
  const [translations, setTranslations] = useState<Translations>({});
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
        const res = await fetch('/api/admin/platform/languages', { credentials: 'include' });
        if (!res.ok) throw new Error((await res.json()).error || 'Failed to load');
        const data = await res.json();
        setLanguages(data.languages || []);
        setCountries(data.countries || []);
      } catch (e: any) {
        setError(e?.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    })();
  }, [authLoading, admin, allowed]);

  function toggleLanguage(code: string) {
    setLanguages(prev => prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]);
  }

  function addCountry(code: string) {
    code = code.trim();
    if (!code) return;
    setCountries(prev => prev.includes(code) ? prev : [...prev, code]);
  }

  function removeCountry(code: string) {
    setCountries(prev => prev.filter(c => c !== code));
  }

  function setTranslation(lang: string, key: string, value: string) {
    setTranslations(prev => ({
      ...prev,
      [lang]: { ...(prev[lang] || {}), [key]: value },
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
        body: JSON.stringify({ languages, countries, translations }),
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
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>i18n Manager</h1>
      {loading ? (
        <div style={{ color: '#9ca3af' }}>Loading...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Languages</h2>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {['en','es','fr','de','it','pt','ru','ja','zh','hi','sw','yo','ha','ig'].map(code => (
                <button 
                  key={code} 
                  onClick={() => toggleLanguage(code)} 
                  style={{
                    padding: '0.5rem 0.75rem',
                    border: '1px solid #6b7280',
                    borderRadius: '0.375rem',
                    backgroundColor: languages.includes(code) ? '#3b82f6' : 'transparent',
                    color: languages.includes(code) ? 'white' : '#d1d5db',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Countries</h2>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <input 
                id="countryInput" 
                style={{ 
                  padding: '0.5rem', 
                  borderRadius: '0.375rem', 
                  border: '1px solid #6b7280', 
                  backgroundColor: '#4b5563', 
                  color: 'white',
                  flex: 1
                }} 
                placeholder="Add country code (e.g., NG, US)" 
              />
              <button 
                onClick={() => {
                  const el = document.getElementById('countryInput') as HTMLInputElement | null;
                  if (el) { addCountry(el.value); el.value = ''; }
                }} 
                style={{
                  padding: '0.5rem 1rem',
                  border: '1px solid #6b7280',
                  borderRadius: '0.375rem',
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                Add
              </button>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {countries.map(c => (
                <span 
                  key={c} 
                  style={{ 
                    padding: '0.5rem 0.75rem', 
                    border: '1px solid #6b7280', 
                    borderRadius: '0.375rem', 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    backgroundColor: '#4b5563'
                  }}
                >
                  {c}
                  <button 
                    onClick={() => removeCountry(c)} 
                    style={{ color: '#ef4444', cursor: 'pointer', border: 'none', background: 'none' }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Translations</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {languages.map(lang => (
                <div key={lang} style={{ border: '1px solid #6b7280', borderRadius: '0.375rem', padding: '1rem', backgroundColor: '#4b5563' }}>
                  <h3 style={{ fontWeight: '600', marginBottom: '0.75rem', color: 'white' }}>{lang}</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <input 
                      placeholder="key" 
                      style={{ 
                        padding: '0.5rem', 
                        borderRadius: '0.375rem', 
                        border: '1px solid #6b7280', 
                        backgroundColor: '#374151', 
                        color: 'white'
                      }} 
                      onBlur={(e) => e.target.value && setTranslation(lang, e.target.value, (document.getElementById(`${lang}-val`) as HTMLInputElement)?.value || '')} 
                    />
                    <input 
                      id={`${lang}-val`} 
                      placeholder="value" 
                      style={{ 
                        padding: '0.5rem', 
                        borderRadius: '0.375rem', 
                        border: '1px solid #6b7280', 
                        backgroundColor: '#374151', 
                        color: 'white'
                      }} 
                    />
                  </div>
                </div>
              ))}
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
              fontSize: '1rem',
              fontWeight: '500',
              cursor: saving ? 'not-allowed' : 'pointer',
              opacity: saving ? 0.5 : 1,
              transition: 'all 0.2s',
              alignSelf: 'flex-start'
            }}
          >
            {saving ? 'Saving...' : 'Save All'}
          </button>
          {saved && <p style={{ color: '#10b981', fontSize: '0.875rem' }}>Saved.</p>}
          {error && <p style={{ color: '#ef4444', fontSize: '0.875rem' }}>{error}</p>}
        </div>
      )}
    </div>
  );
}


