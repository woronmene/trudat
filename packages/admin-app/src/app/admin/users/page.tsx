import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin-auth';

export default async function AdminUsersPage() {
  const admin = await getAdminSession();
  
  if (!admin) {
    redirect('/');
  }

  // Enforce role: ContentAdmin, SuperAdmin, or OwnerAdmin only
  const allowedRoles = new Set(['ContentAdmin','SuperAdmin','OwnerAdmin']);
  if (!allowedRoles.has((admin.role as any) || '')) {
    redirect('/');
  }

  // Get user statistics
  const [totalUsers, verifiedUsersCount, emailOnlyVerifiedCount, phoneOnlyVerifiedCount, recentUsers] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({
      where: {
        emailVerified: { not: null },
        phoneVerified: { not: null }
      }
    }),
    prisma.user.count({
      where: {
        emailVerified: { not: null },
        phoneVerified: null
      }
    }),
    prisma.user.count({
      where: {
        emailVerified: null,
        phoneVerified: { not: null }
      }
    }),
    prisma.user.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        username: true,
        email: true,
        createdAt: true,
        emailVerified: true,
        phoneVerified: true
      }
    })
  ]);

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>User Management</h1>
      
      {/* User Statistics */}
      <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>User Statistics</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#3b82f6' }}>{totalUsers}</div>
            <div style={{ color: '#9ca3af' }}>Total Users</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{verifiedUsersCount}</div>
            <div style={{ color: '#9ca3af' }}>Fully Verified</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>(Email + Phone)</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>{emailOnlyVerifiedCount}</div>
            <div style={{ color: '#9ca3af' }}>Email Only</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#8b5cf6' }}>{phoneOnlyVerifiedCount}</div>
            <div style={{ color: '#9ca3af' }}>Phone Only</div>
          </div>
        </div>
      </div>

      {/* Recent Users */}
      <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1rem', color: 'white' }}>Recent Users</h2>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid #4b5563' }}>
                <th style={{ padding: '0.75rem', color: 'white' }}>Username</th>
                <th style={{ padding: '0.75rem', color: 'white' }}>Email</th>
                <th style={{ padding: '0.75rem', color: 'white' }}>Email Status</th>
                <th style={{ padding: '0.75rem', color: 'white' }}>Phone Status</th>
                <th style={{ padding: '0.75rem', color: 'white' }}>Can Vote</th>
                <th style={{ padding: '0.75rem', color: 'white' }}>Joined</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.map((user) => (
                <tr key={user.id} style={{ borderBottom: '1px solid #4b5563' }}>
                  <td style={{ padding: '0.75rem', color: 'white' }}>{user.username}</td>
                  <td style={{ padding: '0.75rem', color: '#9ca3af' }}>{user.email}</td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '0.25rem', 
                      fontSize: '0.75rem',
                      backgroundColor: user.emailVerified ? '#10b981' : '#ef4444',
                      color: 'white'
                    }}>
                      {user.emailVerified ? '✓ Verified' : '✗ Unverified'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '0.25rem', 
                      fontSize: '0.75rem',
                      backgroundColor: user.phoneVerified ? '#10b981' : '#ef4444',
                      color: 'white'
                    }}>
                      {user.phoneVerified ? '✓ Verified' : '✗ Unverified'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '0.25rem', 
                      fontSize: '0.75rem',
                      backgroundColor: (user.emailVerified && user.phoneVerified) ? '#10b981' : '#ef4444',
                      color: 'white'
                    }}>
                      {(user.emailVerified && user.phoneVerified) ? '✓ Can Vote' : '✗ Cannot Vote'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem', color: '#9ca3af' }}>
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
