import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin-auth';
import AdManagement from '@/components/admin/AdManagement';

export default async function AdminAdsPage() {
  const admin = await getAdminSession();
  
  if (!admin) {
    redirect('/');
  }

  // Fetch banner ads with their related data
  const ads = await prisma.bannerAd.findMany({
    include: {
      user: {
        select: {
          id: true,
          username: true,
          email: true,
          userLevel: true
        }
      },
      admin: {
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  // Transform ads to match BannerAd type
  const transformedAds = ads.map(ad => ({
    ...ad,
    description: ad.description ?? undefined,
    s3Key: ad.s3Key ?? undefined,
    rejectionReason: ad.rejectionReason ?? undefined,
    linkUrl: ad.linkUrl ?? '',
    approvedAt: ad.approvedAt ?? undefined,
    endDate: ad.endDate ?? undefined,
    createdBy: ad.createdBy ?? undefined,
    userId: ad.userId ?? undefined,
    amount: ad.amount ?? undefined,
    user: ad.user ? {
      id: ad.user.id,
      username: ad.user.username,
      email: ad.user.email,
      userLevel: ad.user.userLevel
    } : undefined,
    admin: ad.admin ? {
      id: ad.admin.id,
      email: ad.admin.email,
      displayName: ad.admin.firstName && ad.admin.lastName ? `${ad.admin.firstName} ${ad.admin.lastName}` : undefined,
      role: 'Admin' // Default role since it's not included in the query
    } : undefined
  }));

  return (
    <div style={{ padding: '2rem', backgroundColor: '#1f2937', minHeight: '100vh', color: 'white' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', color: 'white' }}>Banner Ad Management</h1>
      <AdManagement ads={transformedAds} />
    </div>
  );
} 
