import { Suspense } from 'react';
import VoteStats from './VoteStats';
import VoteMap from './VoteMap';
import VoteHistory from './VoteHistory';
import { VoteManagement } from './VoteManagement';

export default function AdminVotesPage() {
  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Vote Analytics & Management</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        {/* Vote Statistics */}
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Vote Statistics</h2>
          <div style={{ color: '#9ca3af' }}>
            Vote statistics will be available soon
          </div>
        </div>

        {/* Vote Map */}
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Vote Distribution</h2>
          <div style={{ color: '#9ca3af' }}>
            Vote map will be available soon
          </div>
        </div>

        {/* Vote Management */}
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', gridColumn: '1 / -1' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Vote Management</h2>
          <div style={{ color: '#9ca3af' }}>
            Vote management tools will be available soon
          </div>
        </div>

        {/* Vote History */}
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', gridColumn: '1 / -1' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Vote History</h2>
          <div style={{ color: '#9ca3af' }}>
            Vote history will be available soon
          </div>
        </div>
      </div>
    </div>
  );
} 
