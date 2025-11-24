"use client";
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';

export default function AdminLegalPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;
    if (!admin) {
      router.push('/');
      return;
    }
  }, [admin, authLoading, router]);

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Legal Management</h1>
      
      <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Legal Documents</h2>
        <p style={{ color: '#9ca3af', marginBottom: '1.5rem' }}>
          Manage legal documents, terms of service, privacy policies, and compliance requirements.
        </p>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          <Link href="/admin/legal/terms" style={{ textDecoration: 'none' }}>
            <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', border: '1px solid transparent' }}
                 onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#5b6573'; e.currentTarget.style.borderColor = '#3b82f6'; }}
                 onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#4b5563'; e.currentTarget.style.borderColor = 'transparent'; }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>📋</div>
              <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Terms of Service</div>
              <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Edit terms and conditions</div>
            </div>
          </Link>
          
          <Link href="/admin/legal/privacy" style={{ textDecoration: 'none' }}>
            <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', border: '1px solid transparent' }}
                 onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#5b6573'; e.currentTarget.style.borderColor = '#3b82f6'; }}
                 onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#4b5563'; e.currentTarget.style.borderColor = 'transparent'; }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🔒</div>
              <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Privacy Policy</div>
              <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Manage privacy policy</div>
            </div>
          </Link>
          
          <Link href="/admin/legal/compliance" style={{ textDecoration: 'none' }}>
            <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', border: '1px solid transparent' }}
                 onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#5b6573'; e.currentTarget.style.borderColor = '#3b82f6'; }}
                 onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#4b5563'; e.currentTarget.style.borderColor = 'transparent'; }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>✅</div>
              <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Compliance</div>
              <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Compliance requirements</div>
            </div>
          </Link>
          
          <Link href="/admin/legal/data-protection" style={{ textDecoration: 'none' }}>
            <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', border: '1px solid transparent' }}
                 onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#5b6573'; e.currentTarget.style.borderColor = '#3b82f6'; }}
                 onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#4b5563'; e.currentTarget.style.borderColor = 'transparent'; }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🛡️</div>
              <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Data Protection</div>
              <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>GDPR and data protection</div>
            </div>
          </Link>

          <Link href="/admin/legal/cookies" style={{ textDecoration: 'none' }}>
            <div style={{ backgroundColor: '#4b5563', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s', border: '1px solid transparent' }}
                 onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#5b6573'; e.currentTarget.style.borderColor = '#3b82f6'; }}
                 onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#4b5563'; e.currentTarget.style.borderColor = 'transparent'; }}>
              <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🍪</div>
              <div style={{ fontWeight: '600', color: 'white', marginBottom: '0.25rem' }}>Cookie Policy</div>
              <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>Edit cookie policy</div>
            </div>
          </Link>
        </div>
      </div>

      {/* Versioning & Publish (UI-only scaffold) */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', marginTop: '1rem' }}>
        <div style={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, padding: '1rem' }}>
          <div style={{ fontWeight: 600, color: 'white', marginBottom: '0.75rem' }}>Version History</div>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e5e7eb', fontSize: 14 }}>
              <div>
                <div style={{ fontWeight: 600 }}>Privacy Policy (he)</div>
                <div style={{ color: '#9ca3af' }}>2025-01-10 12:00 • admin@example.com</div>
              </div>
              <button style={{ color: '#3b82f6' }}>Restore</button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e5e7eb', fontSize: 14 }}>
              <div>
                <div style={{ fontWeight: 600 }}>Terms of Service (en)</div>
                <div style={{ color: '#9ca3af' }}>2025-01-08 09:05 • admin@example.com</div>
              </div>
              <button style={{ color: '#3b82f6' }}>Restore</button>
            </div>
          </div>
        </div>
        <div style={{ background: '#111827', border: '1px solid #374151', borderRadius: 8, padding: '1rem' }}>
          <div style={{ fontWeight: 600, color: 'white', marginBottom: '0.75rem' }}>Publish Workflow</div>
          <div style={{ display: 'grid', gap: '0.5rem', fontSize: 14 }}>
            <label>Publish Date</label>
            <input type="datetime-local" style={{ background: 'white', color: '#111827', borderRadius: 6, padding: '0.5rem', border: '1px solid #374151' }} />
            <label>Required Locales</label>
            <select multiple style={{ background: 'white', color: '#111827', borderRadius: 6, padding: '0.5rem', border: '1px solid #374151' }}>
              <option>en</option>
              <option>he</option>
              <option>es</option>
            </select>
            <button
              onClick={async () => {
                const publishAt = (document.querySelector('input[type="datetime-local"]') as HTMLInputElement)?.value || null;
                const requiredLocales = Array.from((document.querySelector('select[multiple]') as HTMLSelectElement)?.selectedOptions || []).map(o => o.value);
                await fetch('/api/admin/legal/publish', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ page: 'terms-of-service', requiredLocales, publishAt })
                });
                alert('Publish scheduled');
              }}
              style={{ background: '#2563eb', color: 'white', border: 'none', padding: '0.5rem 0.75rem', borderRadius: 6, marginTop: '0.5rem' }}
            >
              Schedule Publish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
