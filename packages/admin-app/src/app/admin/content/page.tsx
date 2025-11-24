import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin-auth';
import ContentStats from '@/components/admin/content/ContentStats';
import RecentPolls from '@/components/admin/content/RecentPolls';
import ContentActions from '@/components/admin/content/ContentActions';

export default async function ContentAdmin() {
  const admin = await getAdminSession();

  if (!admin) {
    redirect('/');
  }

  const [recentPolls, totalPolls, pendingPolls, totalComments, totalCategories] = await Promise.all([
    prisma.poll.findMany({
      take: 5,
      orderBy: {
        createdAt: 'desc'
      }
    }),
    prisma.poll.count(),
    prisma.poll.count({
      where: { status: 'PENDING' }
    }),
    prisma.comment.count(),
    prisma.category.count()
  ]);

  const contentStats = {
    totalPolls,
    pendingPolls,
    totalComments,
    totalCategories
  };

  // Simplified permissions for now - OwnerAdmin can do everything
  const canCreatePolls = admin?.role === 'OwnerAdmin';
  const canManageCategories = admin?.role === 'OwnerAdmin';
  const canManageComments = admin?.role === 'OwnerAdmin';

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>Content Management</h1>
      </div>

      <ContentStats
        totalPolls={Number(contentStats.totalPolls)}
        pendingPolls={Number(contentStats.pendingPolls)}
        totalComments={Number(contentStats.totalComments)}
        totalCategories={Number(contentStats.totalCategories)}
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginTop: '1.5rem' }}>
        <RecentPolls polls={recentPolls} />
        <ContentActions
          canCreatePolls={canCreatePolls}
          canManageCategories={canManageCategories}
          canManageComments={canManageComments}
        />
      </div>
    </div>
  );
} 
