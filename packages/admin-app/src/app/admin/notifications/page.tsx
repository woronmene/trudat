'use client';

export default function NotificationsPage() {
  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Notifications</h1>
        <p style={{ color: '#9ca3af', marginBottom: '1.5rem' }}>
          Manage templates, segments, and scheduling. This is a UI scaffold; wire to APIs and data.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1rem' }}>
          <div style={{ background: '#111827', borderRadius: 8, padding: '1rem', border: '1px solid #374151' }}>
            <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Templates</h2>
            <button style={{ background: '#2563eb', color: 'white', border: 'none', padding: '0.5rem 0.75rem', borderRadius: 6 }}>New Template</button>
            <ul style={{ marginTop: '0.75rem', color: '#e5e7eb' }}>
              <li>Welcome (en, es, he)</li>
              <li>Payment Receipt (en)</li>
            </ul>
          </div>
          <div style={{ background: '#111827', borderRadius: 8, padding: '1rem', border: '1px solid #374151' }}>
            <h2 style={{ fontSize: '1rem', marginBottom: '0.75rem' }}>Compose</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <select defaultValue="email"><option value="email">Email</option><option value="push">Push</option><option value="inapp">In‑App</option></select>
              <select defaultValue="en"><option value="en">English</option><option value="he">Hebrew</option></select>
            </div>
            <input placeholder="Subject" style={{ width: '100%', marginTop: '0.5rem' }} />
            <textarea placeholder="Body" rows={6} style={{ width: '100%', marginTop: '0.5rem' }} />
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              <button style={{ background: '#374151', color: 'white', border: 'none', padding: '0.5rem 0.75rem', borderRadius: 6 }}>Preview</button>
              <button style={{ background: '#2563eb', color: 'white', border: 'none', padding: '0.5rem 0.75rem', borderRadius: 6 }}>Test Send</button>
              <button style={{ background: '#059669', color: 'white', border: 'none', padding: '0.5rem 0.75rem', borderRadius: 6 }}>Schedule</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


