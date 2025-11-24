import { getMongoDb } from '@/lib/mongo';

export default async function AdminMessagesPage() {
  let items: any[] = [];
  
  try {
    const db = await getMongoDb();
    const col = db.collection('contactMessages');
    items = await col.find({}).sort({ createdAt: -1 }).limit(200).toArray();
  } catch (e) {
    console.error('Failed to read from MongoDB:', e);
    items = [];
  }

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Contact Messages</h1>
      <div style={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 3fr 2fr 2fr', padding: '12px 16px', borderBottom: '1px solid #374151', fontWeight: 600 }}>
          <div>Name</div>
          <div>Email</div>
          <div>Subject</div>
          <div>Status</div>
          <div>Created</div>
        </div>
        {items.length === 0 ? (
          <div style={{ padding: 16, color: '#9ca3af' }}>No messages yet.</div>
        ) : (
          items.map((m: any) => (
            <div key={m.id || m._id} style={{ display: 'grid', gridTemplateColumns: '2fr 2fr 3fr 2fr 2fr', padding: '12px 16px', borderBottom: '1px solid #374151' }}>
              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.name}</div>
              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.email}</div>
              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.subject || ''}</div>
              <div>{m.status || 'new'}</div>
              <div>{m.createdAt ? new Date(m.createdAt).toLocaleString() : ''}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


