import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin-auth';
import Link from 'next/link';

export default async function ModerationDashboard() {
  const admin = await getAdminSession();
  
  if (!admin) {
    redirect('/');
  }

  // Fetch moderation stats - simplified for now
  const [
    pendingReports,
    totalReports,
    flaggedContent
  ] = await Promise.all([
    prisma.contentReport.count({ where: { status: 'pending' } }),
    prisma.contentReport.count(),
    prisma.poll.count({ where: { status: 'FLAGGED' } })
  ]);

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>Content Moderation</h1>
        <div style={{ fontSize: '0.875rem', color: '#9ca3af' }}>
          Welcome back, {admin.displayName || admin.email}
        </div>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '0.75rem', backgroundColor: '#dc2626', borderRadius: '0.5rem', marginRight: '1rem' }}>
              <svg style={{ width: '1.5rem', height: '1.5rem', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#9ca3af', margin: '0 0 0.25rem 0' }}>Pending Reports</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '600', color: 'white', margin: '0' }}>{pendingReports}</p>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '0.75rem', backgroundColor: '#3b82f6', borderRadius: '0.5rem', marginRight: '1rem' }}>
              <svg style={{ width: '1.5rem', height: '1.5rem', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#9ca3af', margin: '0 0 0.25rem 0' }}>Total Reports</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '600', color: 'white', margin: '0' }}>{totalReports}</p>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '0.75rem', backgroundColor: '#f59e0b', borderRadius: '0.5rem', marginRight: '1rem' }}>
              <svg style={{ width: '1.5rem', height: '1.5rem', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#9ca3af', margin: '0 0 0.25rem 0' }}>Flagged Content</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '600', color: 'white', margin: '0' }}>{flaggedContent}</p>
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ padding: '0.75rem', backgroundColor: '#10b981', borderRadius: '0.5rem', marginRight: '1rem' }}>
              <svg style={{ width: '1.5rem', height: '1.5rem', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#9ca3af', margin: '0 0 0.25rem 0' }}>Recent Actions</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '600', color: 'white', margin: '0' }}>0</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <Link href="/admin/moderation/reports" style={{ textDecoration: 'none' }}>
          <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', transition: 'all 0.2s', cursor: 'pointer' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ padding: '0.75rem', backgroundColor: '#dc2626', borderRadius: '0.5rem', marginRight: '1rem' }}>
                <svg style={{ width: '1.5rem', height: '1.5rem', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.268 19.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', margin: '0 0 0.25rem 0' }}>Content Reports</h3>
                <p style={{ fontSize: '0.875rem', color: '#9ca3af', margin: '0' }}>Review and moderate reported content</p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/admin/moderation/flagged" style={{ textDecoration: 'none' }}>
          <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', transition: 'all 0.2s', cursor: 'pointer' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ padding: '0.75rem', backgroundColor: '#f59e0b', borderRadius: '0.5rem', marginRight: '1rem' }}>
                <svg style={{ width: '1.5rem', height: '1.5rem', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </div>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', margin: '0 0 0.25rem 0' }}>Flagged Content</h3>
                <p style={{ fontSize: '0.875rem', color: '#9ca3af', margin: '0' }}>Manage flagged polls and comments</p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/admin/content" style={{ textDecoration: 'none' }}>
          <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', transition: 'all 0.2s', cursor: 'pointer' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ padding: '0.75rem', backgroundColor: '#3b82f6', borderRadius: '0.5rem', marginRight: '1rem' }}>
                <svg style={{ width: '1.5rem', height: '1.5rem', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', margin: '0 0 0.25rem 0' }}>Content Management</h3>
                <p style={{ fontSize: '0.875rem', color: '#9ca3af', margin: '0' }}>Manage polls, comments, and categories</p>
              </div>
            </div>
          </div>
        </Link>

        <Link href="/admin/legal" style={{ textDecoration: 'none' }}>
          <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', transition: 'all 0.2s', cursor: 'pointer' }}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ padding: '0.75rem', backgroundColor: '#10b981', borderRadius: '0.5rem', marginRight: '1rem' }}>
                <svg style={{ width: '1.5rem', height: '1.5rem', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', margin: '0 0 0.25rem 0' }}>Guidelines</h3>
                <p style={{ fontSize: '0.875rem', color: '#9ca3af', margin: '0' }}>Manage content guidelines and policies</p>
              </div>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
